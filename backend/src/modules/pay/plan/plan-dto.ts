import { SAFETY_REASON_TEXT, SafetyLevel } from '../../../common/enums/market';
import { PAY_ERROR_MESSAGES } from '../../../common/enums/pay';
import { PLAN_SKIPPED_LIMIT } from '../../../common/enums/plan';
import type { MixHolding } from '../../../lib/mix';
import type { WalletHolding } from '../market/market.port';
import { byValueDesc } from '../../../lib/ranking';
import type { PlanDroppedDto, PlanLegDto, PlanSkippedDto } from './dto';
import type { Assessed } from './plan-inputs';
import type { LegResult } from './plan-leg.runner';
import type { Dropped } from './plan-settle';

export const toDroppedDto = (
    d: Dropped,
    symbols: ReadonlyMap<string, string | null>,
): PlanDroppedDto => ({
    mint: d.mint,
    symbol: symbols.get(d.mint) ?? null,
    failure: d.failure,
    failureText: PAY_ERROR_MESSAGES[d.failure],
});

export const toLegDto = (
    r: LegResult,
    held: ReadonlyMap<string, Pick<WalletHolding, 'symbol' | 'decimals'>>,
): PlanLegDto => ({
    mint: r.mint,
    symbol: held.get(r.mint)?.symbol ?? null,
    decimals: held.get(r.mint)?.decimals ?? null,
    outUsdcMinor: r.outUsdcMinor.toString(),
    inBaseUnits: r.inBaseUnits?.toString() ?? null,
    reimbursementUsdcMinor: r.reimbursementUsdcMinor?.toString() ?? null,
    ok: r.failure === null,
    failure: r.failure,
    failureText: r.failure && PAY_ERROR_MESSAGES[r.failure],
});

/** RISKY holdings the picker never tries, most valuable first, with the rules they failed. */
export const toSkippedDtos = (
    holdings: readonly MixHolding[],
    assessed: ReadonlyMap<string, Assessed>,
    symbols: ReadonlyMap<string, string | null>,
): PlanSkippedDto[] =>
    byValueDesc(holdings.filter((h) => h.safety === SafetyLevel.RISKY))
        .slice(0, PLAN_SKIPPED_LIMIT)
        .map((h) => ({
            mint: h.mint,
            symbol: symbols.get(h.mint) ?? null,
            level: SafetyLevel.RISKY,
            reasons: (assessed.get(h.mint)?.reasons ?? []).map((r) => ({
                code: r.code,
                text: SAFETY_REASON_TEXT[r.code],
                measured: r.measured,
            })),
        }));
