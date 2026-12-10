import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Keypair, PublicKey } from '@solana/web3.js';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { RepoError } from '../../../common/errors/repo.error';
import { PayError } from '../../../common/errors/pay.error';
import { UNIQUE_VIOLATION } from '../../../common/enums/prisma';
import {
    FIAT_DECIMALS,
    INVOICE_MAX_MINOR,
    INVOICE_MIN_MINOR,
} from '../../../common/enums/money';
import {
    amountFieldError,
    assertFields,
} from '../../../common/errors/field-errors';
import { FieldErrorReason } from '../../../common/enums/validation';
import {
    CHECKOUT_PATH_PREFIX,
    PayErrorCode,
    RECEIPT_PATH_PREFIX,
} from '../../../common/enums/pay';
import { FiatCurrency, Network } from '../../../../generated/prisma/enums';
import { fiatToUsdcMinor } from '../../../lib/money';
import { MARKET_SERVICE, type MarketService } from '../market/market.port';
import {
    CreateInvoiceDto,
    InvoiceLimitsResponseDto,
    InvoiceResponse,
    InvoiceRow,
    invoiceSelect,
} from './dto';

const toInvoice = (row: InvoiceRow): InvoiceResponse => ({
    ...row,
    fiatMinor: row.fiatMinor.toString(),
    fxRateScaled: row.fxRateScaled.toString(),
    usdcTargetMinor: row.usdcTargetMinor.toString(),
    usdcReceivedMinor: row.usdcReceivedMinor.toString(),
    checkoutPath: `${CHECKOUT_PATH_PREFIX}${row.id}`,
    receiptPath: `${RECEIPT_PATH_PREFIX}${row.id}`,
});

const INVOICE_LIMITS: InvoiceLimitsResponseDto = {
    limits: Object.values(FiatCurrency).map((fiatCurrency) => ({
        fiatCurrency,
        minMinor: INVOICE_MIN_MINOR[fiatCurrency].toString(),
        maxMinor: INVOICE_MAX_MINOR[fiatCurrency].toString(),
    })),
};

const isWalletAddress = (value: string): boolean => {
    try {
        return PublicKey.isOnCurve(new PublicKey(value).toBytes());
    } catch {
        return false;
    }
};

@Injectable()
export class InvoicesService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        @Inject(MARKET_SERVICE) private readonly market: MarketService,
        private readonly config: ConfigService,
    ) {}

    async create(
        idempotencyKey: string,
        dto: CreateInvoiceDto,
    ): Promise<InvoiceResponse> {
        const existing = await this.findRow({ idempotencyKey });
        if (existing) return toInvoice(existing);

        const fiatMinor = BigInt(dto.fiatMinor);
        this.assertCreatable(dto, fiatMinor);
        const fxRateScaled = await this.fxRate(dto.fiatCurrency);

        const created = await this.invoiceRepo
            .create({
                data: {
                    ...dto,
                    idempotencyKey,
                    fiatMinor,
                    fxRateScaled,
                    usdcTargetMinor: fiatToUsdcMinor(
                        fiatMinor,
                        FIAT_DECIMALS[dto.fiatCurrency],
                        fxRateScaled,
                    ),
                    reference: Keypair.generate().publicKey.toBase58(),
                },
                select: invoiceSelect,
            })
            .catch((error: unknown) => this.replayRace(error, idempotencyKey));
        return toInvoice(created);
    }

    /** The amounts an invoice may ask for, per currency; the creation form validates against them. */
    limits(): InvoiceLimitsResponseDto {
        return INVOICE_LIMITS;
    }

    async findPublic(id: string): Promise<InvoiceResponse> {
        const row = await this.findRow({ id });
        if (!row) throw new PayError(PayErrorCode.NOT_FOUND);
        return toInvoice(row);
    }

    private findRow(where: { id: string } | { idempotencyKey: string }) {
        return this.invoiceRepo.findUnique({ where, select: invoiceSelect });
    }

    // Two concurrent requests with one key: the loser of the unique index replays the winner.
    private async replayRace(
        error: unknown,
        idempotencyKey: string,
    ): Promise<InvoiceRow> {
        if (
            error instanceof RepoError &&
            error.hasPrismaCode(UNIQUE_VIOLATION)
        ) {
            const winner = await this.findRow({ idempotencyKey });
            if (winner) return winner;
        }
        throw error;
    }

    /** Every failing field at once, so the form can mark them all (ApiErrorDto.fields). */
    private assertCreatable(dto: CreateInvoiceDto, fiatMinor: bigint): void {
        const liveEnabled = this.config.getOrThrow<boolean>('LIVE_ENABLED');
        assertFields([
            amountFieldError('fiatMinor', dto.fiatCurrency, fiatMinor),
            isWalletAddress(dto.destination)
                ? null
                : {
                      field: 'destination',
                      reason: FieldErrorReason.INVALID_ADDRESS,
                  },
            dto.network === Network.MAINNET && !liveEnabled
                ? {
                      field: 'network',
                      reason: FieldErrorReason.NETWORK_DISABLED,
                  }
                : null,
        ]);
    }

    // BR-8: no stale or invented rate; any market failure refuses the invoice.
    private async fxRate(currency: FiatCurrency): Promise<bigint> {
        const rates = await this.market.fxRates().catch((cause: unknown) => {
            throw new PayError(PayErrorCode.PRICE_UNAVAILABLE, { cause });
        });
        const rate = rates[currency] as bigint | undefined;
        if (rate === undefined || rate <= 0n) {
            throw new PayError(PayErrorCode.PRICE_UNAVAILABLE);
        }
        return rate;
    }
}
