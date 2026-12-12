import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Keypair, PublicKey, type Transaction } from '@solana/web3.js';
import { QuoteRepo } from '../../../common/repos/quote.repo';
import { SETTLEMENT_ASSET_SAFETY } from '../../../common/enums/checkout';
import { MARKET_SERVICE, type MarketService } from '../market/market.port';
import { messageHash } from '../settlement/message-hash';
import { SettlementService } from '../settlement/settlement.service';
import { SponsoredBuilder } from '../settlement/sponsored.builder';
import type { Sponsor } from '../settlement/sponsorship';
import { FundingService } from './funding.service';
import {
    type PreparedQuote,
    devnetPricing,
    quoteResponse,
} from './quote-inputs';
import type { QuoteResponseDto } from './dto';

interface DevnetBuild {
    transaction: Transaction;
    blockhash: string;
    lastValidBlockHeight: number;
    inBaseUnits: bigint;
    reimbursementUsdcMinor: bigint | null;
    relayerAllowanceLamports: bigint | null;
    createsAccounts: boolean;
}

/** Devnet quotes: native SOL or devnet USDC straight to the vendor; sponsored ones USDC only. */
@Injectable()
export class DevnetQuotesService {
    constructor(
        private readonly quoteRepo: QuoteRepo,
        private readonly settlement: SettlementService,
        private readonly sponsored: SponsoredBuilder,
        private readonly funding: FundingService,
        @Inject(MARKET_SERVICE) private readonly market: MarketService,
        private readonly config: ConfigService,
    ) {}

    async create(
        intentId: string,
        ...leg: Parameters<DevnetQuotesService['prepare']>
    ): Promise<QuoteResponseDto> {
        return (await this.prepare(...leg)).book(intentId);
    }

    /** Builds and checks a quote without booking it (see MainnetQuotesService.prepare). */
    async prepare(
        destination: string,
        owner: PublicKey,
        mint: PublicKey,
        remaining: bigint,
        sponsor?: Sponsor,
    ): Promise<PreparedQuote<DevnetBuild>> {
        const priced = await devnetPricing(this.market, mint, remaining);
        const vendor = new PublicKey(destination);
        const reference = Keypair.generate().publicKey;
        let built: DevnetBuild;
        let rent: bigint | null = null;
        if (sponsor) {
            // The amount includes the reimbursement, known once the transaction is built.
            built = await this.sponsored.buildDevnet({
                owner: owner.toBase58(),
                destinationWallet: destination,
                inputMint: mint.toBase58(),
                outUsdcMinor: remaining,
                reference: reference.toBase58(),
                slippageBps: 0,
                ...sponsor,
            });
            await this.funding.assertFundable(
                owner,
                vendor,
                mint,
                built.inBaseUnits,
                true,
            );
        } else {
            rent = await this.funding.assertFundable(
                owner,
                vendor,
                mint,
                priced.inBaseUnits,
                false,
            );
            built = {
                ...(await this.settlement.buildDevnetTransfer({
                    owner,
                    destination: vendor,
                    mint,
                    amount: priced.inBaseUnits,
                    reference,
                })),
                inBaseUnits: priced.inBaseUnits,
                reimbursementUsdcMinor: null,
                relayerAllowanceLamports: null,
                createsAccounts: false,
            };
        }
        const book = async (intentId: string, rentLamports = rent) => {
            const quote = await this.quoteRepo.create({
                data: {
                    intentId,
                    owner: owner.toBase58(),
                    mint: mint.toBase58(),
                    ...priced,
                    inBaseUnits: built.inBaseUnits,
                    outUsdcMinor: remaining,
                    safety: SETTLEMENT_ASSET_SAFETY,
                    reference: reference.toBase58(),
                    messageHash: sponsor
                        ? messageHash(built.transaction)
                        : null,
                    relayerAllowanceLamports: built.relayerAllowanceLamports,
                    blockhash: built.blockhash,
                    lastValidBlockHeight: BigInt(built.lastValidBlockHeight),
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
                inBaseUnits: built.inBaseUnits,
                outUsdcMinor: remaining,
                transaction: built.transaction.serialize({
                    requireAllSignatures: false,
                    verifySignatures: false,
                }),
                reimbursementUsdcMinor: built.reimbursementUsdcMinor,
                createsAccounts: built.createsAccounts,
                rentLamports,
            });
        };
        return { mint, needs: built, book };
    }
}
