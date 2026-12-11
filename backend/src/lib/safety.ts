import {
    RISKY_REASONS,
    SAFETY_ESTABLISHED_MIN_GT_SCORE,
    SAFETY_ESTABLISHED_MIN_LIQUIDITY_USD_MICRO,
    SAFETY_MAX_MOVE_24H_BPS,
    SAFETY_MAX_TOP10_BPS,
    SAFETY_MIN_GT_SCORE,
    SAFETY_MIN_LIQUIDITY_USD_MICRO,
    SAFETY_RULES_VERSION,
    SafetyLevel,
    SafetyReasonCode,
} from '../common/enums/market';

/** What CoinGecko's token info says about a mint; null fields were not reported. */
export interface SafetyInfo {
    gtScore: number | null;
    mintAuthority: boolean | null;
    freezeAuthority: boolean | null;
    honeypot: boolean | null;
    top10Bps: number | null;
}

/** Live market signals for the same mint. */
export interface SafetyMarket {
    change24hBps: number | null;
    reserveUsdMicro: bigint | null;
}

/** One rule that fired, with the value it measured (for "Top 10 holders own 72%"). */
export interface SafetyReason {
    code: SafetyReasonCode;
    measured: string | null;
}

export interface SafetyAssessment {
    level: SafetyLevel;
    reasons: SafetyReason[];
    rulesVersion: number;
}

const reason = (
    code: SafetyReasonCode,
    measured: string | null = null,
): SafetyReason => ({ code, measured });

const BPS_PER_PERCENT = 100;
const MICRO_PER_USD = 1_000_000n;

/** Display text only (the rule itself compared integers): 7240 bps → "72.4%". */
const percent = (bps: number): string =>
    `${(bps / BPS_PER_PERCENT).toFixed(1)}%`;

const dollars = (micro: bigint): string =>
    `$${(micro / MICRO_PER_USD).toLocaleString('en-US')}`;

/**
 * BR-7, stated to the user: honeypot, live mint or freeze authority, top-10 holders over
 * 50 %, or a GeckoTerminal score under 40 make a token RISKY; pool liquidity under $10k or a
 * 24 h move over 10 % make it CAUTION ("may cost more"). Top-10 concentration is only CAUTION
 * for an established token (deep pool and a good score), whose top holders are treasuries.
 * Without token info the core rules can't be checked, so a token with no risky signal is
 * UNKNOWN, never SAFE.
 */
const isEstablished = (
    info: SafetyInfo,
    market: SafetyMarket | null,
): boolean =>
    info.gtScore !== null &&
    info.gtScore >= SAFETY_ESTABLISHED_MIN_GT_SCORE &&
    market?.reserveUsdMicro != null &&
    market.reserveUsdMicro >= SAFETY_ESTABLISHED_MIN_LIQUIDITY_USD_MICRO;

export const assessSafety = (
    info: SafetyInfo | null,
    market: SafetyMarket | null,
): SafetyAssessment => {
    const reasons: SafetyReason[] = [];
    if (info) {
        if (info.honeypot === true)
            reasons.push(reason(SafetyReasonCode.HONEYPOT));
        if (info.mintAuthority === true)
            reasons.push(reason(SafetyReasonCode.MINT_AUTHORITY));
        if (info.freezeAuthority === true)
            reasons.push(reason(SafetyReasonCode.FREEZE_AUTHORITY));
        if (info.top10Bps !== null && info.top10Bps > SAFETY_MAX_TOP10_BPS)
            reasons.push(
                reason(SafetyReasonCode.TOP_HOLDERS, percent(info.top10Bps)),
            );
        if (info.gtScore !== null && info.gtScore < SAFETY_MIN_GT_SCORE)
            reasons.push(
                reason(SafetyReasonCode.LOW_SCORE, info.gtScore.toFixed(0)),
            );
    } else {
        reasons.push(reason(SafetyReasonCode.NO_DATA));
    }
    if (
        market?.reserveUsdMicro != null &&
        market.reserveUsdMicro < SAFETY_MIN_LIQUIDITY_USD_MICRO
    ) {
        reasons.push(
            reason(
                SafetyReasonCode.LOW_LIQUIDITY,
                dollars(market.reserveUsdMicro),
            ),
        );
    }
    if (
        market?.change24hBps != null &&
        Math.abs(market.change24hBps) > SAFETY_MAX_MOVE_24H_BPS
    ) {
        reasons.push(
            reason(SafetyReasonCode.VOLATILE, percent(market.change24hBps)),
        );
    }

    const codes = reasons.map((r) => r.code);
    const established = info !== null && isEstablished(info, market);
    const isRisky = (c: SafetyReasonCode): boolean =>
        RISKY_REASONS.includes(c) &&
        !(c === SafetyReasonCode.TOP_HOLDERS && established);
    const level = codes.some(isRisky)
        ? SafetyLevel.RISKY
        : !info
          ? SafetyLevel.UNKNOWN
          : codes.length > 0
            ? SafetyLevel.CAUTION
            : SafetyLevel.SAFE;
    return { level, reasons, rulesVersion: SAFETY_RULES_VERSION };
};

/** Native SOL and USDC settle the invoice themselves, so they are never risk-flagged. */
export const settlementAssetSafety = (): SafetyAssessment => ({
    level: SafetyLevel.SAFE,
    reasons: [],
    rulesVersion: SAFETY_RULES_VERSION,
});
