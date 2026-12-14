import { Inject, Injectable } from '@nestjs/common';
import { PAYABLE_INTENT_STATUSES } from '../../../common/enums/checkout';
import { FIAT_DECIMALS } from '../../../common/enums/money';
import {
    amountFieldError,
    assertFields,
} from '../../../common/errors/field-errors';
import { PayErrorCode } from '../../../common/enums/pay';
import { PayError } from '../../../common/errors/pay.error';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { Network } from '../../../../generated/prisma/enums';
import { fiatToUsdcMinor } from '../../../lib/money';
import { toPublicKey } from '../checkout/quote-inputs';
import {
    MARKET_DATA_SERVICE,
    type MarketDataService,
} from '../market/market.port';
import type {
    PlanRequestDto,
    PlanResponseDto,
    PreviewPlanRequestDto,
} from './dto';
import { DevnetPlanService } from './devnet-plan.service';
import { PlanService } from './plan.service';

/** Turns a preview's fiat amount or an invoice's remaining balance into a plan request. */
@Injectable()
export class PlanEntryService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        @Inject(MARKET_DATA_SERVICE) private readonly market: MarketDataService,
        private readonly plans: PlanService,
        private readonly devnetPlans: DevnetPlanService,
    ) {}

    /** Any mainnet wallet and a bill in fiat, at the live rate (IC-15's preview, for plans). */
    async preview(dto: PreviewPlanRequestDto): Promise<PlanResponseDto> {
        const fiatMinor = BigInt(dto.fiatMinor);
        assertFields([
            amountFieldError('fiatMinor', dto.fiatCurrency, fiatMinor),
        ]);
        const owner = toPublicKey(dto.address);
        // The rate and the wallet's balances load together; the plan then reads the
        // balances from the market cache (15 s) instead of a second CoinGecko call.
        const [rates] = await Promise.all([
            this.market.fxRates(),
            this.market.walletBalances(owner.toBase58()),
        ]);
        return this.plans.plan({
            owner,
            targetUsdcMinor: fiatToUsdcMinor(
                fiatMinor,
                FIAT_DECIMALS[dto.fiatCurrency],
                rates[dto.fiatCurrency],
            ),
            vendor: null,
            sponsored: dto.sponsored === true,
        });
    }

    /** The invoice's remaining USDC, planned on the invoice's network (devnet: USDC and SOL only). */
    async forInvoice(
        intentId: string,
        dto: PlanRequestDto,
    ): Promise<PlanResponseDto> {
        const intent = await this.invoiceRepo.findUnique({
            where: { id: intentId },
            select: {
                network: true,
                status: true,
                destination: true,
                usdcTargetMinor: true,
                usdcReceivedMinor: true,
            },
        });
        if (!intent) throw new PayError(PayErrorCode.NOT_FOUND);
        const remaining = intent.usdcTargetMinor - intent.usdcReceivedMinor;
        if (
            !PAYABLE_INTENT_STATUSES.includes(intent.status) ||
            remaining <= 0n
        ) {
            throw new PayError(PayErrorCode.INVOICE_NOT_PAYABLE);
        }
        const req = {
            owner: toPublicKey(dto.owner),
            targetUsdcMinor: remaining,
            vendor: toPublicKey(intent.destination),
            sponsored: dto.sponsored === true,
        };
        return intent.network === Network.MAINNET
            ? this.plans.plan(req)
            : this.devnetPlans.plan(req);
    }
}
