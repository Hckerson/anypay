import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair, PublicKey } from '@solana/web3.js';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { QuoteRepo } from '../../../common/repos/quote.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_DECIMALS } from '../../../common/enums/money';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    PAYABLE_INTENT_STATUSES,
    SETTLEMENT_ASSET_SAFETY,
    SOL_DECIMALS,
    USDC_PRICE_USD_SCALED,
} from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';
import { usdcToTokenBaseUnits } from '../../../lib/money';
import { MARKET_SERVICE, type MarketService } from '../market/market.port';
import { SettlementService } from '../settlement/settlement.service';
import { FundingService } from './funding.service';
import { MainnetQuotesService } from './mainnet-quotes.service';
import { toPublicKey, usdPrice } from './quote-inputs';
import { CreateQuoteDto, QuoteResponseDto } from './dto';

interface PricedAmount {
    decimals: number;
    inBaseUnits: bigint;
    priceUsdScaled: bigint;
}

@Injectable()
export class QuotesService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly quoteRepo: QuoteRepo,
        private readonly settlement: SettlementService,
        private readonly funding: FundingService,
        @Inject(MARKET_SERVICE) private readonly market: MarketService,
        private readonly config: ConfigService,
        private readonly mainnet: MainnetQuotesService,
    ) {}

    async create(
        intentId: string,
        dto: CreateQuoteDto,
    ): Promise<QuoteResponseDto> {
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
        const owner = toPublicKey(dto.owner);
        const mint = toPublicKey(dto.mint);
        if (intent.network === Network.MAINNET) {
            return this.mainnet.create(
                intentId,
                intent.destination,
                owner,
                mint,
                remaining,
            );
        }
        const priced = await this.price(mint, remaining);
        const destination = new PublicKey(intent.destination);
        await this.funding.assertFundable(
            owner,
            destination,
            mint,
            priced.inBaseUnits,
        );

        const reference = Keypair.generate().publicKey;
        const { transaction, blockhash, lastValidBlockHeight } =
            await this.settlement.buildDevnetTransfer({
                owner,
                destination,
                mint,
                amount: priced.inBaseUnits,
                reference,
            });
        const quote = await this.quoteRepo.create({
            data: {
                intentId,
                owner: owner.toBase58(),
                mint: mint.toBase58(),
                ...priced,
                outUsdcMinor: remaining,
                safety: SETTLEMENT_ASSET_SAFETY,
                reference: reference.toBase58(),
                blockhash,
                lastValidBlockHeight: BigInt(lastValidBlockHeight),
                expiresAt: new Date(
                    Date.now() + this.config.getOrThrow<number>('QUOTE_TTL_MS'),
                ),
            },
            select: { id: true, expiresAt: true },
        });

        return {
            quoteId: quote.id,
            mint: mint.toBase58(),
            inBaseUnits: priced.inBaseUnits.toString(),
            outUsdcMinor: remaining.toString(),
            expiresAt: quote.expiresAt,
            transaction: transaction
                .serialize({ requireAllSignatures: false })
                .toString('base64'),
        };
    }

    // Devnet settles only native SOL (priced at the real mainnet rate, BR-8) or devnet USDC.
    private async price(
        mint: PublicKey,
        remaining: bigint,
    ): Promise<PricedAmount> {
        if (mint.toBase58() === USDC_MINT[Network.DEVNET]) {
            return {
                decimals: USDC_DECIMALS,
                inBaseUnits: remaining,
                priceUsdScaled: USDC_PRICE_USD_SCALED,
            };
        }
        if (!mint.equals(NATIVE_MINT))
            throw new PayError(PayErrorCode.VALIDATION);

        const price = await usdPrice(this.market, NATIVE_MINT.toBase58());
        return {
            decimals: SOL_DECIMALS,
            inBaseUnits: usdcToTokenBaseUnits(remaining, price, SOL_DECIMALS),
            priceUsdScaled: price,
        };
    }
}
