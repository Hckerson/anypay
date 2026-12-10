import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NATIVE_MINT } from '@solana/spl-token';
import type { PublicKey } from '@solana/web3.js';
import { MIX_MAX_LEGS } from '../../../common/enums/checkout';
import { MARKET_DATA_SOURCE } from '../../../common/enums/market';
import { PLAN_REPICK_LIMIT } from '../../../common/enums/plan';
import { Network } from '../../../../generated/prisma/enums';
import { usdPrice } from '../checkout/quote-inputs';
import {
    MARKET_DATA_SERVICE,
    type MarketDataService,
} from '../market/market.port';
import { TokenSafetyService } from '../market/token-safety.service';
import { RelayerService } from '../settlement/relayer.service';
import type { Sponsor } from '../settlement/sponsorship';
import { swapPadBps } from '../settlement/swap-ladder';
import type { PlanResponseDto } from './dto';
import {
    legOverheadsFor,
    safetyOf,
    solReserve,
    toMixHoldings,
} from './plan-inputs';
import { PlanLegRunner } from './plan-leg.runner';
import { toDroppedDto, toLegDto, toSkippedDtos } from './plan-dto';
import { settle } from './plan-settle';

export interface PlanRequest {
    owner: PublicKey;
    targetUsdcMinor: bigint;
    /** The invoice's vendor; null for a preview. */
    vendor: PublicKey | null;
    sponsored: boolean;
}

/**
 * Dust pays the bill: up to MIX_MAX_LEGS holdings that together cover it, each leg built
 * and simulated on mainnet in parallel. A leg with no route or a failed simulation drops
 * that token and the picker tries again (PLAN_REPICK_LIMIT times). Read-only.
 */
const SOL = NATIVE_MINT.toBase58();

@Injectable()
export class PlanService {
    constructor(
        private readonly config: ConfigService,
        @Inject(MARKET_DATA_SERVICE) private readonly market: MarketDataService,
        private readonly safety: TokenSafetyService,
        private readonly relayer: RelayerService,
        private readonly legs: PlanLegRunner,
    ) {}

    async plan(req: PlanRequest): Promise<PlanResponseDto> {
        const owner = req.owner.toBase58();
        const [held, sponsor] = await Promise.all([
            this.market.walletBalances(owner),
            req.sponsored ? this.sponsorFor(owner) : Promise.resolve(null),
        ]);
        const overheads = legOverheadsFor(sponsor);
        const runLeg = this.legs.memo({
            owner: req.owner,
            vendor: req.vendor,
            sponsor,
            overheads,
        });
        const assessed = await safetyOf(this.safety, held);
        // Sponsored: SOL is not offered (a wallet paying in SOL pays its own fee, and the
        // sponsored builders refuse it); unsponsored: SOL net of the plan's own costs.
        const holdings = toMixHoldings(
            sponsor ? held.filter((h) => h.mint !== SOL) : held,
            assessed,
            solReserve(),
        );
        const { mix, results, dropped } = await settle(
            {
                holdings,
                targetUsdcMinor: req.targetUsdcMinor,
                maxLegs: MIX_MAX_LEGS,
                legOverheadUsdcMinor: overheads.other,
                firstLegOverheadUsdcMinor: overheads.first,
                padBps: swapPadBps(
                    this.config.getOrThrow<number>('SLIPPAGE_BPS'),
                ),
            },
            runLeg,
            PLAN_REPICK_LIMIT,
        );

        const tokens = new Map(held.map((h) => [h.mint, h]));
        const symbols = new Map(held.map((h) => [h.mint, h.symbol]));
        return {
            owner,
            targetUsdcMinor: req.targetUsdcMinor.toString(),
            shortUsdcMinor: mix.shortUsdcMinor.toString(),
            legs: results.map((r) => toLegDto(r, tokens)),
            payable:
                mix.shortUsdcMinor === 0n &&
                results.length > 0 &&
                results.every((r) => r.failure === null),
            sponsored: sponsor !== null,
            dropped: dropped.map((d) => toDroppedDto(d, symbols)),
            skipped: toSkippedDtos(holdings, assessed, symbols),
            plannedAt: new Date(),
            source: MARKET_DATA_SOURCE,
        };
    }

    private async sponsorFor(owner: string): Promise<Sponsor> {
        await this.relayer.assertCanSponsor(Network.MAINNET, owner);
        return {
            relayer: this.relayer.publicKey(Network.MAINNET),
            solPriceUsdScaled: await usdPrice(
                this.market,
                NATIVE_MINT.toBase58(),
            ),
        };
    }
}
