import { Inject, Injectable } from '@nestjs/common';
import { NATIVE_MINT } from '@solana/spl-token';
import type { PublicKey } from '@solana/web3.js';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { PAYABLE_INTENT_STATUSES } from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';
import { MARKET_SERVICE, type MarketService } from '../market/market.port';
import { RelayerService } from '../settlement/relayer.service';
import type { Sponsor } from '../settlement/sponsorship';
import { DevnetQuotesService } from './devnet-quotes.service';
import { MainnetQuotesService } from './mainnet-quotes.service';
import { toPublicKey, usdPrice } from './quote-inputs';
import { CreateQuoteDto, QuoteResponseDto } from './dto';

/** Quotes an invoice's remaining USDC for one token, on the invoice's network. */
@Injectable()
export class QuotesService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        @Inject(MARKET_SERVICE) private readonly market: MarketService,
        private readonly relayer: RelayerService,
        private readonly mainnet: MainnetQuotesService,
        private readonly devnet: DevnetQuotesService,
    ) {}

    async create(
        intentId: string,
        dto: CreateQuoteDto,
    ): Promise<QuoteResponseDto> {
        const intent = await this.payable(intentId);
        const owner = toPublicKey(dto.owner);
        const sponsor = dto.sponsored
            ? await this.sponsorFor(intent.network, owner)
            : undefined;
        return this.quotesOn(intent.network).create(
            intentId,
            intent.destination,
            owner,
            toPublicKey(dto.mint),
            intent.remaining,
            sponsor,
        );
    }

    private quotesOn(network: Network) {
        return network === Network.MAINNET ? this.mainnet : this.devnet;
    }

    /** The invoice, if it can still be paid, with the USDC it is still owed. */
    async payable(intentId: string) {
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
        return { ...intent, remaining };
    }

    /**
     * The relayer's gate first (sponsoring on, its balance floor, this wallet's cap), then
     * its key and the SOL rate the reimbursement is priced at (CoinGecko, as everywhere).
     */
    async sponsorFor(
        network: Network,
        owner: PublicKey,
        legs = 1,
    ): Promise<Sponsor> {
        await this.relayer.assertCanSponsor(network, owner.toBase58(), legs);
        return {
            relayer: this.relayer.publicKey(network),
            solPriceUsdScaled: await usdPrice(
                this.market,
                NATIVE_MINT.toBase58(),
            ),
        };
    }
}
