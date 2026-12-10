import { PAY_ERROR_MESSAGES } from '../../../common/enums/pay';
import type { PlanDroppedDto, PlanLegDto } from './dto';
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
    symbols: ReadonlyMap<string, string | null>,
): PlanLegDto => ({
    mint: r.mint,
    symbol: symbols.get(r.mint) ?? null,
    outUsdcMinor: r.outUsdcMinor.toString(),
    inBaseUnits: r.inBaseUnits?.toString() ?? null,
    reimbursementUsdcMinor: r.reimbursementUsdcMinor?.toString() ?? null,
    ok: r.failure === null,
    failure: r.failure,
    failureText: r.failure && PAY_ERROR_MESSAGES[r.failure],
});
