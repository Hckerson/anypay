import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { unpackMint } from '@solana/spl-token';
import { Keypair, PublicKey } from '@solana/web3.js';
import { QuoteRepo } from '../../../common/repos/quote.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { PRICE_USD_SCALE, USDC_DECIMALS } from '../../../common/enums/money';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    SETTLEMENT_ASSET_SAFETY,
    USDC_PRICE_USD_SCALED,
} from '../../../common/enums/checkout';
import { Network, SafetyLevel } from '../../../../generated/prisma/enums';
import { premiumBps } from '../../../lib/money';
import { MARKET_SERVICE, type MarketService } from '../market/market.port';
import { TokenSafetyService } from '../market/token-safety.service';
import { MainnetConnection } from '../settlement/mainnet-connection';
import { MainnetSwapBuilder } from '../settlement/mainnet-swap.builder';
import { MainnetFundingService } from './mainnet-funding.service';
import { QuoteResponseDto } from './dto';
import { usdPrice } from './quote-inputs';

interface MainnetPricing {
    decimals: number;
    priceUsdScaled: bigint;
    safety: SafetyLevel;
}

/** Mainnet quotes: a Jupiter swap (or a direct USDC transfer) into the vendor's USDC account. */
@Injectable()
export class MainnetQuotesService {
    constructor(
        private readonly quoteRepo: QuoteRepo,
        private readonly builder: MainnetSwapBuilder,
        private readonly mainnetFunding: MainnetFundingService,
        @Inject(MARKET_SERVICE) private readonly market: MarketService,
        private readonly mainnet: MainnetConnection,
        private readonly config: ConfigService,
        private readonly safety: TokenSafetyService,
    ) {}

    async create(
        intentId: string,
        destination: string,
        owner: PublicKey,
        mint: PublicKey,
        remaining: bigint,
    ): Promise<QuoteResponseDto> {
        if (!this.config.getOrThrow<boolean>('LIVE_ENABLED')) {
            throw new PayError(PayErrorCode.INVOICE_NOT_PAYABLE);
        }
        const isUsdc = mint.toBase58() === USDC_MINT[Network.MAINNET];
        // Priced before routing, so an unpriceable token never costs Jupiter calls.
        const pricing = isUsdc
            ? {
                  decimals: USDC_DECIMALS,
                  priceUsdScaled: USDC_PRICE_USD_SCALED,
                  safety: SETTLEMENT_ASSET_SAFETY,
              }
            : await this.price(mint);
        const reference = Keypair.generate().publicKey;
        const payment = await this.builder.buildMainnetPayment({
            owner: owner.toBase58(),
            destinationWallet: destination,
            inputMint: mint.toBase58(),
            outUsdcMinor: remaining,
            reference: reference.toBase58(),
            slippageBps: this.config.getOrThrow<number>('SLIPPAGE_BPS'),
        });
        await this.mainnetFunding.assertMainnetFundable(owner, mint, payment);

        const costUsdMinor =
            (payment.inBaseUnits * pricing.priceUsdScaled) /
            10n ** BigInt(pricing.decimals + PRICE_USD_SCALE - USDC_DECIMALS);
        const quote = await this.quoteRepo.create({
            data: {
                intentId,
                owner: owner.toBase58(),
                mint: mint.toBase58(),
                ...pricing,
                inBaseUnits: payment.inBaseUnits,
                outUsdcMinor: remaining,
                premiumBps: isUsdc ? 0 : premiumBps(costUsdMinor, remaining),
                route: payment.route ?? undefined,
                reference: reference.toBase58(),
                blockhash: payment.blockhash,
                lastValidBlockHeight: BigInt(payment.lastValidBlockHeight),
                expiresAt: new Date(
                    Date.now() + this.config.getOrThrow<number>('QUOTE_TTL_MS'),
                ),
            },
            select: { id: true, expiresAt: true },
        });

        return {
            quoteId: quote.id,
            mint: mint.toBase58(),
            inBaseUnits: payment.inBaseUnits.toString(),
            outUsdcMinor: remaining.toString(),
            expiresAt: quote.expiresAt,
            transaction: Buffer.from(payment.transaction.serialize()).toString(
                'base64',
            ),
        };
    }

    /** Live CoinGecko price plus the mint's on-chain decimals (Token or Token-2022). */
    private async price(mint: PublicKey): Promise<MainnetPricing> {
        const [priceUsdScaled, decimals, safety] = await Promise.all([
            usdPrice(this.market, mint.toBase58()),
            this.mainnet.run(async (c) => {
                const account = await c.getAccountInfo(mint);
                try {
                    return unpackMint(mint, account, account?.owner).decimals;
                } catch (cause) {
                    throw new PayError(PayErrorCode.VALIDATION, { cause });
                }
            }),
            this.safety.assess(mint.toBase58()),
        ]);
        return { decimals, priceUsdScaled, safety: safety.level };
    }
}
