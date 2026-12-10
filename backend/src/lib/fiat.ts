/** Locale per currency so the symbol reads naturally ("₦25,000.00", "£12.50"). */
const LOCALE: Record<string, string> = {
    NGN: 'en-NG',
    USD: 'en-US',
    EUR: 'en-IE',
    GBP: 'en-GB',
};

/**
 * Minor units as display money: 2500000n NGN → "₦25,000.00". The amount reaches Intl as an
 * exact decimal string, never a float, so large invoices format without rounding.
 */
export const formatFiat = (
    minor: bigint,
    currency: string,
    decimals: number,
): string => {
    const digits = minor.toString().padStart(decimals + 1, '0');
    const exact =
        decimals === 0
            ? digits
            : `${digits.slice(0, -decimals)}.${digits.slice(-decimals)}`;
    return new Intl.NumberFormat(LOCALE[currency] ?? 'en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(exact as Intl.StringNumericLiteral);
};

/** "7xKXtg2C…sgAsU" for a base58 address. */
export const shortAddress = (address: string): string =>
    address.length <= 12
        ? address
        : `${address.slice(0, 4)}…${address.slice(-4)}`;
