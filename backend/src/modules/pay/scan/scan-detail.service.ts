import { Injectable } from '@nestjs/common';
import { SCAN_DETAIL_LIMIT } from '../../../common/enums/market';
import { byValueDesc } from '../../../lib/ranking';
import { Network } from '../../../../generated/prisma/enums';
import { TokenSafetyService } from '../market/token-safety.service';
import { type FundingContext, judge } from './funding-context';
import { TokenCostService } from './token-cost.service';
import type { Candidate } from './token-option';

export interface ScanTarget {
    network: Network;
    owner: string;
    remaining: bigint;
    funding: FundingContext;
}

/** The scan's per-token detail: safety, routed cost, and "covers" re-judged on the real input. */
@Injectable()
export class ScanDetailService {
    constructor(
        private readonly safety: TokenSafetyService,
        private readonly costs: TokenCostService,
    ) {}

    /**
     * Details the top SCAN_DETAIL_LIMIT by value, those that cover first, in place.
     * Resolves the ones with no swap route ("Can't swap").
     */
    async detailTop(
        candidates: Candidate[],
        t: ScanTarget,
    ): Promise<Set<Candidate>> {
        const detailed = [
            ...byValueDesc(candidates.filter((c) => c.covers)),
            ...byValueDesc(candidates.filter((c) => !c.covers)),
        ].slice(0, SCAN_DETAIL_LIMIT);
        const unroutable = new Set<Candidate>();
        await Promise.all(detailed.map((c) => this.detail(c, t, unroutable)));
        return unroutable;
    }

    /**
     * Safety for every detailed token; a routed cost for those that cover, which then
     * re-judges "covers" with the real (padded) input instead of the spot estimate.
     */
    private async detail(
        c: Candidate,
        t: ScanTarget,
        unroutable: Set<Candidate>,
    ): Promise<void> {
        const { holding } = c;
        const [safety, cost] = await Promise.allSettled([
            this.safety.assess(holding.mint, holding.market),
            c.covers
                ? this.costs.cost({
                      network: t.network,
                      mint: holding.mint,
                      owner: t.owner,
                      decimals: holding.decimals,
                      priceUsdScaled: holding.market.priceUsdScaled,
                      remainingUsdcMinor: t.remaining,
                  })
                : Promise.resolve(null),
        ]);
        if (safety.status === 'fulfilled') {
            c.safety = safety.value.level;
            c.reasons = safety.value.reasons;
            c.logoUrl = safety.value.info?.imageUrl ?? null;
        }
        if (cost.status === 'fulfilled') {
            c.premiumBps = cost.value?.premiumBps ?? null;
            if (cost.value) judge(t.funding, c, cost.value.inBaseUnits);
        } else if (this.costs.isUnroutable(cost.reason)) {
            unroutable.add(c);
        }
    }
}
