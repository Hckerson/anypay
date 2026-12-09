import {
    EXCLUDED_REASON_TEXT,
    ExcludedReason,
    SAFETY_REASON_TEXT,
    SafetyLevel,
} from '../../../common/enums/market';
import type { SafetyReason } from '../../../lib/safety';
import { valueUsdMicro } from '../../../lib/valuation';
import type { TokenMarket, WalletHolding } from '../market/market.port';
import type { ExcludedTokenDto, SafetyReasonDto, TokenOptionDto } from './dto';

export type PricedHolding = WalletHolding & { market: TokenMarket };

/** A holding being ranked: integers stay bigint until the response is built. */
export interface Candidate {
    holding: PricedHolding;
    valueUsdMicro: bigint;
    covers: boolean;
    /** The token amount is there; the wallet lacks SOL for fees and rent. */
    needsSol: boolean;
    /** Payable only because AnyPay's relayer pays the fee (quote it with `sponsored: true`). */
    feeCovered: boolean;
    /** The routed input for the amount owed, once a route was found; null = spot only. */
    routedInBaseUnits: bigint | null;
    safety: SafetyLevel | null;
    reasons: SafetyReason[];
    premiumBps: number | null;
    logoUrl: string | null;
}

export const isPriced = (h: WalletHolding): h is PricedHolding =>
    h.market !== null;

export const toCandidate = (
    holding: PricedHolding,
    remainingUsdcMinor: bigint | null,
): Candidate => {
    const value = valueUsdMicro(
        holding.balanceBaseUnits,
        holding.market.priceUsdScaled,
        holding.decimals,
    );
    return {
        holding,
        valueUsdMicro: value,
        covers: remainingUsdcMinor !== null && value >= remainingUsdcMinor,
        needsSol: false,
        feeCovered: false,
        routedInBaseUnits: null,
        safety: null,
        reasons: [],
        premiumBps: null,
        logoUrl: null,
    };
};

export const toReasonDtos = (reasons: SafetyReason[]): SafetyReasonDto[] =>
    reasons.map(({ code, measured }) => ({
        code,
        text: SAFETY_REASON_TEXT[code],
        measured,
    }));

export const toOptionDto = (c: Candidate): TokenOptionDto => ({
    mint: c.holding.mint,
    symbol: c.holding.symbol,
    name: c.holding.name,
    logoUrl: c.logoUrl,
    decimals: c.holding.decimals,
    balanceBaseUnits: c.holding.balanceBaseUnits.toString(),
    priceUsdScaled: c.holding.market.priceUsdScaled.toString(),
    valueUsdMicro: c.valueUsdMicro.toString(),
    change24hBps: c.holding.market.change24hBps,
    covers: c.covers,
    feeCovered: c.feeCovered,
    safety: c.safety,
    reasons: toReasonDtos(c.reasons),
    premiumBps: c.premiumBps,
});

export const toExcludedDto = (
    h: WalletHolding,
    reason: ExcludedReason,
): ExcludedTokenDto => ({
    mint: h.mint,
    symbol: h.symbol,
    name: h.name,
    balanceBaseUnits: h.balanceBaseUnits.toString(),
    decimals: h.decimals,
    reason,
    reasonText: EXCLUDED_REASON_TEXT[reason],
});
