import { Injectable } from '@nestjs/common';
import { CacheService } from '../../../common/cache/cache.service';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    JUPITER_ORDER_CACHE_PREFIX,
    JUPITER_ORDER_CACHE_TTL_SECONDS,
    JUPITER_SWAP_MODE_EXACT_OUT,
} from '../../../common/enums/external';
import { Network } from '../../../../generated/prisma/enums';
import { JupiterClient } from './jupiter.client';
import type { JupiterOrder } from './jupiter.schema';
import type {
    ExactInBuild,
    ExactInBuildInput,
    ExactOutQuote,
    ExactOutQuoteInput,
} from './routing.types';

/** Jupiter routes exist on mainnet only, so swaps always settle into mainnet USDC. */
const USDC = USDC_MINT[Network.MAINNET];

@Injectable()
export class RoutingService {
    constructor(
        private readonly jupiter: JupiterClient,
        private readonly cache: CacheService,
    ) {}

    /** How much of `inputMint` buys exactly `outUsdcMinor` USDC. Cached 10 s per (mint, amount). */
    async quoteExactOut({
        inputMint,
        outUsdcMinor,
        taker,
    }: ExactOutQuoteInput): Promise<ExactOutQuote> {
        const key = `${JUPITER_ORDER_CACHE_PREFIX}:${inputMint}:${outUsdcMinor}`;
        let order = await this.cache.getJson<JupiterOrder>(key);
        if (!order) {
            order = await this.jupiter.order({
                inputMint,
                outputMint: USDC,
                amount: outUsdcMinor.toString(),
                swapMode: JUPITER_SWAP_MODE_EXACT_OUT,
                taker,
            });
            // Guard against Jupiter silently treating the amount as input.
            if (
                order.swapMode !== JUPITER_SWAP_MODE_EXACT_OUT ||
                BigInt(order.outAmount) !== outUsdcMinor
            ) {
                throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
            }
            await this.cache.setJson(
                key,
                order,
                JUPITER_ORDER_CACHE_TTL_SECONDS,
            );
        }
        return {
            inAmount: BigInt(order.inAmount),
            outUsdcMinor,
            route: {
                router: order.router ?? null,
                swapType: order.swapType ?? null,
                priceImpactPct: order.priceImpactPct ?? null,
                hops: order.routePlan.map((step) => ({
                    label: step.swapInfo.label,
                    percent: step.percent,
                })),
            },
        };
    }

    /** Raw swap instructions spending exactly `inAmount` (`/build` treats amount as input). */
    async buildExactIn({
        inputMint,
        inAmount,
        taker,
        destinationTokenAccount,
        slippageBps,
        payer,
        maxAccounts,
    }: ExactInBuildInput): Promise<ExactInBuild> {
        const build = await this.jupiter.build({
            inputMint,
            outputMint: USDC,
            amount: inAmount.toString(),
            taker,
            destinationTokenAccount,
            slippageBps: slippageBps.toString(),
            ...(payer && { payer }),
            ...(maxAccounts && { maxAccounts: maxAccounts.toString() }),
        });
        return {
            inAmount: BigInt(build.inAmount),
            outAmount: BigInt(build.outAmount),
            minOutAmount: BigInt(build.otherAmountThreshold),
            instructions: {
                computeBudget: build.computeBudgetInstructions,
                setup: build.setupInstructions,
                swap: build.swapInstruction,
                cleanup: build.cleanupInstruction ?? null,
                other: build.otherInstructions,
                tip: build.tipInstruction ?? null,
            },
            addressLookupTableAddresses: Object.keys(
                build.addressesByLookupTableAddress,
            ),
        };
    }
}
