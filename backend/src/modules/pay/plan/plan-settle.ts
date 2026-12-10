import { BPS_DENOMINATOR } from '../../../common/enums/money';
import { PayErrorCode } from '../../../common/enums/pay';
import { PLAN_REPICK_CODES } from '../../../common/enums/plan';
import {
    type MixHolding,
    type MixInput,
    type MixPlan,
    pickMix,
} from '../../../lib/mix';
import { valueUsdMicro } from '../../../lib/valuation';
import type { LegResult, RunLeg } from './plan-leg.runner';

/** A mint a re-pick dropped, and why. */
export interface Dropped {
    mint: string;
    failure: PayErrorCode;
}

export interface Settled {
    mix: MixPlan;
    results: LegResult[];
    dropped: Dropped[];
    repicks: number;
}

/**
 * The holding at the rate its real build showed. The picker sized the leg from CoinGecko's
 * price, the build from Jupiter's quote; a leg near the whole balance fails on that gap
 * (D2: ~1% for SOL). Priced down by one more top pad, as the ladder may still pad again.
 */
const atObservedRate = (
    h: MixHolding,
    estimated: bigint,
    actual: bigint,
    padBps: number,
): MixHolding => {
    const priceUsdScaled =
        (h.priceUsdScaled * estimated * BigInt(BPS_DENOMINATOR)) /
        (actual * BigInt(BPS_DENOMINATOR + padBps));
    return {
        ...h,
        priceUsdScaled,
        valueUsdMicro: valueUsdMicro(
            h.balanceBaseUnits,
            priceUsdScaled,
            h.decimals,
        ),
    };
};

/**
 * Picks, builds and simulates. A leg that ran out of balance on its real quote is re-priced
 * once and re-picked; one with no route or a failed simulation is dropped, with its reason.
 */
export const settle = async (
    base: MixInput,
    runLeg: RunLeg,
    budget: number,
): Promise<Settled> => {
    let { holdings } = base;
    const exclude = new Set<string>();
    const repriced = new Set<string>();
    const dropped: Dropped[] = [];
    let mix = pickMix({ ...base, holdings, exclude });
    for (let repicks = 0; ; repicks++) {
        const results = await Promise.all(
            mix.legs.map((l, i) => runLeg(l.mint, l.outUsdcMinor, i === 0)),
        );
        const failed = results.flatMap((r, i) =>
            r.failure && PLAN_REPICK_CODES.includes(r.failure)
                ? [{ r, failure: r.failure, leg: mix.legs[i] }]
                : [],
        );
        if (failed.length === 0 || repicks >= budget) {
            return { mix, results, dropped, repicks };
        }
        for (const { r, failure, leg } of failed) {
            const actual = r.inBaseUnits;
            if (
                failure === PayErrorCode.INSUFFICIENT_BALANCE &&
                actual !== null &&
                actual > leg.inBaseUnitsEstimate &&
                !repriced.has(r.mint)
            ) {
                repriced.add(r.mint);
                holdings = holdings.map((h) =>
                    h.mint === r.mint
                        ? atObservedRate(
                              h,
                              leg.inBaseUnitsEstimate,
                              actual,
                              base.padBps,
                          )
                        : h,
                );
            } else {
                exclude.add(r.mint);
                dropped.push({ mint: r.mint, failure });
            }
        }
        mix = pickMix({ ...base, holdings, exclude });
    }
};
