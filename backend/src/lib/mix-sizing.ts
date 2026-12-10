import { SafetyLevel } from '../common/enums/market';
import {
    BPS_DENOMINATOR,
    PRICE_USD_SCALE,
    USDC_DECIMALS,
} from '../common/enums/money';
import { USDC_MINT } from '../common/enums/solana';
import { ceilDiv, usdcToTokenBaseUnits } from './money';

/** A dust plan's holding, and how much USDC one leg of it can swap out (spot, padded like the builder). */
export interface MixHolding {
    mint: string;
    decimals: number;
    /** Spendable; for native SOL, net of the plan's fees and rent. */
    balanceBaseUnits: bigint;
    /** USD per whole token × 10^PRICE_USD_SCALE. */
    priceUsdScaled: bigint;
    valueUsdMicro: bigint;
    /** null = not assessed yet: never planned (it could be RISKY). */
    safety: SafetyLevel | null;
}

const isUsdc = (mint: string): boolean =>
    mint === USDC_MINT.DEVNET || mint === USDC_MINT.MAINNET;

/** Spot input for `out` USDC, padded like the builder (a direct USDC transfer is exact). */
export const legInput = (h: MixHolding, out: bigint, padBps: number): bigint =>
    isUsdc(h.mint)
        ? out
        : ceilDiv(
              usdcToTokenBaseUnits(out, h.priceUsdScaled, h.decimals) *
                  BigInt(BPS_DENOMINATOR + padBps),
              BigInt(BPS_DENOMINATOR),
          );

/** The most USDC a holding can swap out with its padded input still within its balance. */
export const maxOut = (h: MixHolding, padBps: number): bigint => {
    if (isUsdc(h.mint)) return h.balanceBaseUnits;
    let out =
        (h.balanceBaseUnits * h.priceUsdScaled * BigInt(BPS_DENOMINATOR)) /
        (BigInt(BPS_DENOMINATOR + padBps) *
            10n ** BigInt(h.decimals + PRICE_USD_SCALE - USDC_DECIMALS));
    // Two ceilings in legInput can overshoot the floor above by a unit or two.
    while (out > 0n && legInput(h, out, padBps) > h.balanceBaseUnits) out--;
    return out;
};

/** Every k-element subset of `items`, in order. */
export function* sets<T>(
    items: readonly T[],
    k: number,
    from = 0,
): Generator<T[]> {
    if (k === 0) {
        yield [];
        return;
    }
    for (let i = from; i <= items.length - k; i++) {
        for (const rest of sets(items, k - 1, i + 1)) yield [items[i], ...rest];
    }
}

export const sum = (xs: bigint[]): bigint => xs.reduce((a, b) => a + b, 0n);
