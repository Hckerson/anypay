import { NATIVE_MINT } from '@solana/spl-token';
import { PAY_ERROR_MESSAGES } from '../../../common/enums/pay';
import {
    MIX_CANDIDATE_LIMIT,
    MIX_MAX_LEGS,
} from '../../../common/enums/checkout';
import {
    PLAN_SPONSORED_ATAS,
    PLAN_TOKEN_ACCOUNT_RENT_LAMPORTS,
    PLAN_WALLET_RENT_EXEMPT_LAMPORTS,
} from '../../../common/enums/plan';
import {
    LAMPORTS_PER_SIGNATURE,
    MAX_COMPUTE_UNIT_LIMIT,
    MICRO_LAMPORTS_PER_LAMPORT,
    SPONSORED_MAX_UNIT_PRICE,
} from '../../../common/enums/solana';
import type { SafetyLevel } from '../../../common/enums/market';
import { ceilDiv } from '../../../lib/money';
import type { MixHolding } from '../../../lib/mix';
import { byValueDesc } from '../../../lib/ranking';
import { valueUsdMicro } from '../../../lib/valuation';
import type { WalletHolding } from '../market/market.port';
import type { TokenSafetyService } from '../market/token-safety.service';
import {
    type RelayerCost,
    type Sponsor,
    reimbursementFor,
} from '../settlement/sponsorship';
import type { PlanLegDto } from './dto';
import type { LegResult } from './plan-leg.runner';

const SOL = NATIVE_MINT.toBase58();

/**
 * SOL an unsponsored plan's own transactions need: per leg the signature and priority at the
 * max limit (priced at the sponsored ceiling; the quote's funding check has the final word),
 * plus the buyer's and vendor's USDC accounts if they must be created, and the wallet's own
 * rent-exempt minimum.
 */
export const solReserve = (legs: number = MIX_MAX_LEGS): bigint =>
    BigInt(legs) *
        (LAMPORTS_PER_SIGNATURE +
            ceilDiv(
                MAX_COMPUTE_UNIT_LIMIT * SPONSORED_MAX_UNIT_PRICE,
                MICRO_LAMPORTS_PER_LAMPORT,
            )) +
    PLAN_SPONSORED_ATAS * PLAN_TOKEN_ACCOUNT_RENT_LAMPORTS +
    PLAN_WALLET_RENT_EXEMPT_LAMPORTS;

/** Native SOL is offered net of `reserve`. */
const spendable = (h: WalletHolding, reserve: bigint): bigint =>
    h.mint === SOL
        ? h.balanceBaseUnits > reserve
            ? h.balanceBaseUnits - reserve
            : 0n
        : h.balanceBaseUnits;

/** Priced holdings as the picker sees them; safety where it was checked, else null. */
export const toMixHoldings = (
    held: readonly WalletHolding[],
    safety: ReadonlyMap<string, SafetyLevel>,
    reserve: bigint = solReserve(),
): MixHolding[] =>
    held.flatMap((h) => {
        const balance = spendable(h, reserve);
        if (!h.market || balance <= 0n) return [];
        return [
            {
                mint: h.mint,
                decimals: h.decimals,
                balanceBaseUnits: balance,
                priceUsdScaled: h.market.priceUsdScaled,
                valueUsdMicro: valueUsdMicro(
                    balance,
                    h.market.priceUsdScaled,
                    h.decimals,
                ),
                safety: safety.get(h.mint) ?? null,
            },
        ];
    });

/** Safety for every holding the picker may consider (it skips an unassessed one). */
export const safetyOf = async (
    safety: TokenSafetyService,
    held: readonly WalletHolding[],
): Promise<Map<string, SafetyLevel>> => {
    const markets = new Map(held.map((h) => [h.mint, h.market]));
    const top = byValueDesc(toMixHoldings(held, new Map())).slice(
        0,
        MIX_CANDIDATE_LIMIT,
    );
    const levels = await Promise.all(
        top.map(async (h) => {
            const s = await safety.assess(h.mint, markets.get(h.mint));
            return [h.mint, s.level] as const;
        }),
    );
    return new Map(levels);
};

/**
 * The builder's ceiling for one sponsored leg: both signatures and priority at the max limit
 * and price; leg 0 also the rent of the shared buyer and vendor USDC accounts (F3).
 */
export const planLegCost = (sharedRent: boolean): RelayerCost => ({
    unitLimit: MAX_COMPUTE_UNIT_LIMIT,
    unitPrice: SPONSORED_MAX_UNIT_PRICE,
    rentLamports: sharedRent
        ? PLAN_SPONSORED_ATAS * PLAN_TOKEN_ACCOUNT_RENT_LAMPORTS
        : 0n,
});

/** Each leg's USDC repayment reserve: leg 0 carries the shared rent. 0 unsponsored. */
export interface LegOverheads {
    first: bigint;
    other: bigint;
}

export const legOverheadsFor = (sponsor: Sponsor | null): LegOverheads =>
    sponsor
        ? {
              first: reimbursementFor(
                  planLegCost(true),
                  sponsor.solPriceUsdScaled,
              ),
              other: reimbursementFor(
                  planLegCost(false),
                  sponsor.solPriceUsdScaled,
              ),
          }
        : { first: 0n, other: 0n };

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
