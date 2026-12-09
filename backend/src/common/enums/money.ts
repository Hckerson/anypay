import { FiatCurrency } from '../../../generated/prisma/enums';

export const USDC_DECIMALS = 6;

export const BPS_DENOMINATOR = 10_000;

export const FIAT_DECIMALS: Record<FiatCurrency, number> = {
    NGN: 2,
    USD: 2,
    EUR: 2,
    GBP: 2,
};

export const INVOICE_MIN_MINOR: Record<FiatCurrency, bigint> = {
    NGN: 10_000n,
    USD: 100n,
    EUR: 100n,
    GBP: 100n,
};

export const INVOICE_MAX_MINOR: Record<FiatCurrency, bigint> = {
    NGN: 500_000_000n,
    USD: 1_000_000n,
    EUR: 1_000_000n,
    GBP: 1_000_000n,
};

export const INVALID_DECIMAL = 'Expected a non-negative finite decimal';

export const INVALID_SCALE = 'Expected a non-negative integer scale';

export const INVALID_DIVISION =
    'Expected a non-negative dividend and a positive divisor';

export const FX_RATE_SCALE = 6;

export const PRICE_USD_SCALE = 12;

export const MAX_DECIMAL_EXPONENT = 100;

/** A positive whole number as a string: how int64 amounts (minor or base units) arrive in requests. */
export const POSITIVE_INTEGER = /^[1-9]\d*$/;
