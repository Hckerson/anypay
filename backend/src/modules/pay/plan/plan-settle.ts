import { PLAN_REPICK_CODES } from '../../../common/enums/plan';
import { type MixInput, type MixPlan, pickMix } from '../../../lib/mix';
import type { LegResult, RunLeg } from './plan-leg.runner';

export interface Settled {
    mix: MixPlan;
    results: LegResult[];
    exclude: Set<string>;
    repicks: number;
}

/** Picks, builds and simulates; a leg with no route or a failed simulation is re-picked away. */
export const settle = async (
    base: MixInput,
    runLeg: RunLeg,
    skip: Set<string>,
    budget: number,
): Promise<Settled> => {
    const exclude = new Set(skip);
    let mix = pickMix({ ...base, exclude });
    for (let repicks = 0; ; repicks++) {
        const results = await Promise.all(
            mix.legs.map((l, i) => runLeg(l.mint, l.outUsdcMinor, i === 0)),
        );
        const failed = results.filter(
            (r) => r.failure && PLAN_REPICK_CODES.includes(r.failure),
        );
        if (failed.length === 0 || repicks >= budget) {
            return { mix, results, exclude, repicks };
        }
        failed.forEach((r) => exclude.add(r.mint));
        mix = pickMix({ ...base, exclude });
    }
};
