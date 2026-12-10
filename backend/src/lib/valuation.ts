import { PRICE_USD_SCALE, USDC_DECIMALS } from '../common/enums/money';
import { decimalToScaled } from './money';

/** Basis points per percent. */
const BPS_PER_PERCENT_SCALE = 2;

/** A CoinGecko USD decimal ("76309888.57") as USD micro-units, rounded down; null stays null. */
export const usdToMicro = (value: string | null): bigint | null =>
    value === null ? null : decimalToScaled(value, USDC_DECIMALS);

/** A CoinGecko USD price per whole token, scaled by 10^PRICE_USD_SCALE; null stays null. */
export const priceToScaled = (value: string | null): bigint | null =>
    value === null ? null : decimalToScaled(value, PRICE_USD_SCALE);

/** A signed percentage decimal ("-1.8867") as whole basis points (-188), truncated toward zero. */
export const percentToBps = (value: string | null): number | null => {
    if (value === null) return null;
    const negative = value.startsWith('-');
    const bps = Number(
        decimalToScaled(
            negative ? value.slice(1) : value,
            BPS_PER_PERCENT_SCALE,
        ),
    );
    return negative && bps !== 0 ? -bps : bps;
};

/** USD micro-units held: base units × price, rounded down (never overstate a balance). */
export const valueUsdMicro = (
    baseUnits: bigint,
    priceUsdScaled: bigint,
    decimals: number,
): bigint =>
    (baseUnits * priceUsdScaled) /
    10n ** BigInt(decimals + PRICE_USD_SCALE - USDC_DECIMALS);
