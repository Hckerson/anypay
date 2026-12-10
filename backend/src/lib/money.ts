import {
    BPS_DENOMINATOR,
    FX_RATE_SCALE,
    INVALID_DECIMAL,
    INVALID_DIVISION,
    INVALID_SCALE,
    MAX_DECIMAL_EXPONENT,
    PRICE_USD_SCALE,
    USDC_DECIMALS,
} from '../common/enums/money';

const DECIMAL = /^(\d+\.?\d*|\.\d+)(?:e([+-]?\d+))?$/i;

const pow10 = (exponent: number): bigint => 10n ** BigInt(exponent);

export const decimalToScaled = (
    value: string | number,
    scale: number,
): bigint => {
    if (!Number.isInteger(scale) || scale < 0)
        throw new RangeError(INVALID_SCALE);
    const match = DECIMAL.exec(String(value));
    if (!match) throw new RangeError(INVALID_DECIMAL);
    const exponent = Number(match[2] ?? 0);
    if (Math.abs(exponent) > MAX_DECIMAL_EXPONENT) {
        throw new RangeError(INVALID_DECIMAL);
    }
    const [whole, fraction = ''] = match[1].split('.');
    const digits = whole + fraction;
    const point = whole.length + exponent + scale;
    if (point <= 0) return 0n;
    return BigInt(digits.slice(0, point).padEnd(point, '0'));
};

/** True when `decimalToScaled` accepts the value; vendor decimals are checked with it at the edge. */
export const isDecimal = (value: string): boolean => {
    try {
        decimalToScaled(value, 0);
        return true;
    } catch {
        return false;
    }
};

export const ceilDiv = (a: bigint, b: bigint): bigint => {
    if (a < 0n || b <= 0n) throw new RangeError(INVALID_DIVISION);
    return (a + b - 1n) / b;
};

export const fiatToUsdcMinor = (
    fiatMinor: bigint,
    fiatDecimals: number,
    fxScaled: bigint,
): bigint =>
    ceilDiv(
        fiatMinor * pow10(USDC_DECIMALS + FX_RATE_SCALE),
        fxScaled * pow10(fiatDecimals),
    );

export const usdcToTokenBaseUnits = (
    usdcMinor: bigint,
    priceUsdScaled: bigint,
    tokenDecimals: number,
): bigint =>
    ceilDiv(
        usdcMinor * pow10(tokenDecimals + PRICE_USD_SCALE),
        priceUsdScaled * pow10(USDC_DECIMALS),
    );

export const premiumBps = (
    costUsdMinor: bigint,
    targetUsdMinor: bigint,
): number => {
    if (costUsdMinor < 0n || targetUsdMinor <= 0n) {
        throw new RangeError(INVALID_DIVISION);
    }
    const excess = (costUsdMinor - targetUsdMinor) * BigInt(BPS_DENOMINATOR);
    // BigInt division truncates toward zero, which is already ceil for a negative excess.
    return Number(
        excess >= 0n
            ? ceilDiv(excess, targetUsdMinor)
            : excess / targetUsdMinor,
    );
};
