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
    SOL_FEE_HEADROOM_LAMPORTS,
    USDC_PRICE_USD_SCALED,
} from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';
import { usdcToTokenBaseUnits } from '../../../lib/money';
import { MARKET_SERVICE, type MarketService } from '../market/market.port';
import { SettlementService } from '../settlement/settlement.service';
import { CreateQuoteDto, QuoteResponseDto } from './dto';

interface PricedAmount {
    decimals: number;
    inBaseUnits: bigint;
    priceUsdScaled: bigint;
}

const toPublicKey = (value: string): PublicKey => {
    try {
        return new PublicKey(value);
    } catch {
        throw new PayError(PayErrorCode.VALIDATION);
    }
};

@Injectable()
export class QuotesService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly quoteRepo: QuoteRepo,
        private readonly settlement: SettlementService,
        @Inject(MARKET_SERVICE) private readonly market: MarketService,
        private readonly config: ConfigService,
    ) {}

    async create(intentId: string, dto: CreateQuoteDto): Promise<QuoteResponseDto> {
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
        if (!PAYABLE_INTENT_STATUSES.includes(intent.status) || remaining <= 0n) {
            throw new PayError(PayErrorCode.INVOICE_NOT_PAYABLE);
        }
        // Task 6b adds the Jupiter swap path for mainnet intents.
        if (intent.network === Network.MAINNET) {
            throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
        }

        const owner = toPublicKey(dto.owner);
        const mint = toPublicKey(dto.mint);
        const priced = await this.price(mint, remaining);
        await this.assertBalance(owner, mint, priced.inBaseUnits);

        const reference = Keypair.generate().publicKey;
        const { transaction, blockhash, lastValidBlockHeight } =
            await this.settlement.buildDevnetTransfer({
                owner,
                destination: new PublicKey(intent.destination),
                mint,
                amount: priced.inBaseUnits,
                reference,
            });
        const quote = await this.quoteRepo.create({
            data: {
                intentId,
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
    private async price(mint: PublicKey, remaining: bigint): Promise<PricedAmount> {
        if (mint.toBase58() === USDC_MINT[Network.DEVNET]) {
            return {
                decimals: USDC_DECIMALS,
                inBaseUnits: remaining,
                priceUsdScaled: USDC_PRICE_USD_SCALED,
            };
        }
        if (!mint.equals(NATIVE_MINT)) throw new PayError(PayErrorCode.VALIDATION);

        const solMint = NATIVE_MINT.toBase58();
        const prices = await this.market
            .tokenPrices([solMint])
            .catch((cause: unknown) => {
                throw new PayError(PayErrorCode.PRICE_UNAVAILABLE, { cause });
            });
        const price = prices[solMint] ?? null;
        if (price === null || price <= 0n) {
            throw new PayError(PayErrorCode.PRICE_UNAVAILABLE);
        }
        return {
            decimals: SOL_DECIMALS,
            inBaseUnits: usdcToTokenBaseUnits(remaining, price, SOL_DECIMALS),
            priceUsdScaled: price,
        };
    }

    private async assertBalance(
        owner: PublicKey,
        mint: PublicKey,
        amount: bigint,
    ): Promise<void> {
        const needed = mint.equals(NATIVE_MINT)
            ? amount + SOL_FEE_HEADROOM_LAMPORTS
            : amount;
        if ((await this.settlement.balanceOf(owner, mint)) < needed) {
            throw new PayError(PayErrorCode.INSUFFICIENT_BALANCE);
        }
    }
}
