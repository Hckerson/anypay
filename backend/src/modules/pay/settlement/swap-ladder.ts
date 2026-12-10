import { Injectable, Logger } from '@nestjs/common';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { BPS_DENOMINATOR } from '../../../common/enums/money';
import {
    MAINNET_SWAP_PAD_ATTEMPTS,
    MIN_SWAP_PAD_BPS,
    SWAP_MAX_ACCOUNTS_LADDER,
} from '../../../common/enums/solana';
import { ceilDiv } from '../../../lib/money';
import { RoutingService } from '../routing/routing.service';
import type { ExactInBuild, RouteSummary } from '../routing/routing.types';
import { writesTo } from './tx-costs';

/** The input pad of a covering build's attempt; the default attempt is the ladder's top pad. */
export const swapPadBps = (
    slippageBps: number,
    attempt = MAINNET_SWAP_PAD_ATTEMPTS,
): number => Math.max(slippageBps, MIN_SWAP_PAD_BPS) * attempt;

export interface CoveringSwap {
    inputMint: string;
    /** USDC the swap must guarantee (the bill, plus the reimbursement when sponsored). */
    outUsdcMinor: bigint;
    taker: string;
    /** Where the swap's USDC lands: the vendor's ATA, or the buyer's on a sponsored payment. */
    destinationTokenAccount: string;
    slippageBps: number;
    /** The relayer on a sponsored payment: it funds Jupiter's setup rent. */
    payer?: string;
}

/**
 * One Jupiter quote, then a covering build per rung of SWAP_MAX_ACCOUNTS_LADDER until the
 * caller's assembled transaction fits one packet; ROUTE_UNAVAILABLE only after the last rung.
 */
@Injectable()
export class SwapLadder {
    private readonly logger = new Logger(SwapLadder.name);

    constructor(private readonly routing: RoutingService) {}

    async fit<T>(
        swap: CoveringSwap,
        assemble: (build: ExactInBuild) => Promise<T | null>,
    ): Promise<{ result: T; route: RouteSummary }> {
        const { result, routes } = await this.fitAll([swap], ([build]) =>
            assemble(build),
        );
        return { result, route: routes[0] };
    }

    /** Several swaps in one transaction: every leg steps down the ladder together. */
    async fitAll<T>(
        swaps: CoveringSwap[],
        assemble: (builds: ExactInBuild[]) => Promise<T | null>,
    ): Promise<{ result: T; routes: RouteSummary[] }> {
        // D3: up to 3 legs quote and build in parallel; 4 stalled Jupiter.
        const quotes = await Promise.all(
            swaps.map((swap) =>
                this.routing.quoteExactOut({
                    inputMint: swap.inputMint,
                    outUsdcMinor: swap.outUsdcMinor,
                    taker: swap.taker,
                }),
            ),
        );
        for (const maxAccounts of SWAP_MAX_ACCOUNTS_LADDER) {
            // Jupiter answers 429 after ~10 builds a minute on our key: a RATE_LIMITED
            // build propagates at once (backing off to the client), never the next rung.
            const builds = await Promise.all(
                swaps.map((swap, i) =>
                    this.covering(swap, quotes[i].inAmount, maxAccounts),
                ),
            );
            const result = await assemble(builds);
            if (result !== null) {
                return { result, routes: quotes.map((q) => q.route) };
            }
            this.logger.warn(
                `swap too large at maxAccounts ${maxAccounts ?? 'default'}`,
            );
        }
        throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
    }

    /**
     * /order is RFQ-priced while /build routes through the aggregator, so the quoted
     * input can fall short. Pad, then pad again, and accept only a build that spends
     * exactly the padded input into the destination and guarantees the target.
     */
    private async covering(
        swap: CoveringSwap,
        quotedIn: bigint,
        maxAccounts: number | undefined,
    ): Promise<ExactInBuild> {
        for (let attempt = 1; attempt <= MAINNET_SWAP_PAD_ATTEMPTS; attempt++) {
            const padded = ceilDiv(
                quotedIn *
                    BigInt(
                        BPS_DENOMINATOR + swapPadBps(swap.slippageBps, attempt),
                    ),
                BigInt(BPS_DENOMINATOR),
            );
            const build = await this.routing.buildExactIn({
                inputMint: swap.inputMint,
                inAmount: padded,
                taker: swap.taker,
                destinationTokenAccount: swap.destinationTokenAccount,
                slippageBps: swap.slippageBps,
                payer: swap.payer,
                maxAccounts,
            });
            if (
                build.inAmount !== padded ||
                !writesTo(build.instructions.swap, swap.destinationTokenAccount)
            ) {
                this.logger.warn(
                    'jupiter build ignored the input amount or the destination',
                );
                throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
            }
            if (build.minOutAmount >= swap.outUsdcMinor) return build;
            this.logger.warn(
                `swap min out ${build.minOutAmount} < ${swap.outUsdcMinor} at pad ${attempt}`,
            );
        }
        throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
    }
}
