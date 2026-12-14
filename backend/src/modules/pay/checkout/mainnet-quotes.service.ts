import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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
import { Network } from '../../../../generated/prisma/enums';
import { premiumBps } from '../../../lib/money';
import { MARKET_SERVICE, type MarketService } from '../market/market.port';
import { TokenSafetyService } from '../market/token-safety.service';
import { MainnetConnection } from '../settlement/mainnet-connection';
import { ExactLegBuilder } from '../settlement/exact-leg.builder';
import {
    type MainnetPayment,
    MainnetSwapBuilder,
} from '../settlement/mainnet-swap.builder';
import { messageHash } from '../settlement/message-hash';
import { SponsoredSwapBuilder } from '../settlement/sponsored-swap.builder';
import type { Sponsor } from '../settlement/sponsorship';
import { MainnetFundingService } from './mainnet-funding.service';
import { QuoteResponseDto } from './dto';
import {
    type PreparedQuote,
    mainnetPricing,
    quoteResponse,
    settlementSymbol,
} from './quote-inputs';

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
        private readonly sponsoredSwap: SponsoredSwapBuilder,
        private readonly exactLeg: ExactLegBuilder,
    ) {}

    async create(
        intentId: string,
        ...leg: Parameters<MainnetQuotesService['prepare']>
    ): Promise<QuoteResponseDto> {
        return (await this.prepare(...leg)).book(intentId);
    }

    /**
     * Builds and checks a quote without booking it, so a batch can check its legs together
     * first. `exactShare` (a batch leg): swap via the buyer's account, pay the vendor exactly.
     */
    async prepare(
        destination: string,
        owner: PublicKey,
        mint: PublicKey,
        remaining: bigint,
        sponsor?: Sponsor,
        exactShare = false,
    ): Promise<PreparedQuote<MainnetPayment>> {
        if (!this.config.getOrThrow<boolean>('LIVE_ENABLED')) {
            throw new PayError(PayErrorCode.INVOICE_NOT_PAYABLE);
        }
        const isUsdc = mint.toBase58() === USDC_MINT[Network.MAINNET];
        // Priced before routing, so an unpriceable token never costs Jupiter calls.
        const pricing = isUsdc
            ? {
                  symbol: settlementSymbol(mint),
                  decimals: USDC_DECIMALS,
                  priceUsdScaled: USDC_PRICE_USD_SCALED,
                  safety: SETTLEMENT_ASSET_SAFETY,
              }
            : await mainnetPricing(
                  this.market,
                  this.mainnet,
                  this.safety,
                  mint,
              );
        const reference = Keypair.generate().publicKey;
        const input = {
            owner: owner.toBase58(),
            destinationWallet: destination,
            inputMint: mint.toBase58(),
            outUsdcMinor: remaining,
            reference: reference.toBase58(),
            slippageBps: this.config.getOrThrow<number>('SLIPPAGE_BPS'),
        };
        // Sponsored: the relayer pays fee and rent, so the buyer's SOL costs below are 0.
        const payment = sponsor
            ? await this.sponsoredSwap.buildMainnetSwap({
                  ...input,
                  ...sponsor,
              })
            : exactShare && !isUsdc
              ? await this.exactLeg.build(input)
              : await this.builder.buildMainnetPayment(input);
        const rent = await this.mainnetFunding.assertMainnetFundable(
            owner,
            mint,
            payment,
        );

        const costUsdMinor =
            (payment.inBaseUnits * pricing.priceUsdScaled) /
            10n ** BigInt(pricing.decimals + PRICE_USD_SCALE - USDC_DECIMALS);
        const book = async (
            intentId: string,
            rentLamports = sponsor ? null : rent,
        ) => {
            const quote = await this.quoteRepo.create({
                data: {
                    intentId,
                    owner: owner.toBase58(),
                    mint: mint.toBase58(),
                    ...pricing,
                    inBaseUnits: payment.inBaseUnits,
                    outUsdcMinor: remaining,
                    premiumBps: isUsdc
                        ? 0
                        : premiumBps(costUsdMinor, remaining),
                    route: payment.route ?? undefined,
                    reference: reference.toBase58(),
                    messageHash: sponsor
                        ? messageHash(payment.transaction)
                        : null,
                    relayerAllowanceLamports: payment.relayerAllowanceLamports,
                    blockhash: payment.blockhash,
                    lastValidBlockHeight: BigInt(payment.lastValidBlockHeight),
                    expiresAt: new Date(
                        Date.now() +
                            this.config.getOrThrow<number>('QUOTE_TTL_MS'),
                    ),
                },
                select: { id: true, expiresAt: true },
            });

            return quoteResponse({
                quote,
                mint: mint.toBase58(),
                inBaseUnits: payment.inBaseUnits,
                outUsdcMinor: remaining,
                transaction: payment.transaction.serialize(),
                reimbursementUsdcMinor: payment.reimbursementUsdcMinor,
                createsAccounts: payment.createsAccounts,
                rentLamports,
            });
        };
        return { mint, needs: payment, book };
    }
}
