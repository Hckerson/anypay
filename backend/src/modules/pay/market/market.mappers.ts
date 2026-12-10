import { NATIVE_MINT } from '@solana/spl-token';
import { FiatCurrency } from '../../../../generated/prisma/enums';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { FX_RATE_SCALE } from '../../../common/enums/money';
import {
    COINGECKO_NATIVE_TOKEN_TYPE,
    FIAT_VS_CURRENCY,
    USDC_COIN_ID,
} from '../../../common/enums/coingecko';
import { decimalToScaled } from '../../../lib/money';
import {
    percentToBps,
    priceToScaled,
    usdToMicro,
    valueUsdMicro,
} from '../../../lib/valuation';
import type {
    SimplePrice,
    TokenPriceBody,
    WalletBalanceRow,
} from './coingecko.schema';
import type { TokenMarket, WalletHolding } from './market.port';

/** A zero or missing price is no price (BR-6), never a free token. */
const toMarket = (
    price: string | null | undefined,
    change: string | null | undefined,
    reserve: string | null | undefined,
): TokenMarket | null => {
    const priceUsdScaled = priceToScaled(price ?? null);
    if (priceUsdScaled === null || priceUsdScaled <= 0n) return null;
    return {
        priceUsdScaled,
        change24hBps: percentToBps(change ?? null),
        reserveUsdMicro: usdToMicro(reserve ?? null),
    };
};

/** Fiat units per 1 USDC, scaled; a missing currency refuses the whole table (BR-8). */
export const toFxRates = (body: SimplePrice): Record<FiatCurrency, string> => {
    const row = body[USDC_COIN_ID] ?? {};
    const rates = {} as Record<FiatCurrency, string>;
    for (const currency of Object.values(FiatCurrency)) {
        const raw = row[FIAT_VS_CURRENCY[currency]];
        const scaled =
            raw === undefined ? 0n : decimalToScaled(raw, FX_RATE_SCALE);
        if (scaled <= 0n) throw new PayError(PayErrorCode.PRICE_UNAVAILABLE);
        rates[currency] = scaled.toString();
    }
    return rates;
};

export const toTokenMarkets = (
    body: TokenPriceBody,
    mints: string[],
): Record<string, TokenMarket | null> => {
    const a = body.data.attributes;
    return Object.fromEntries(
        mints.map((mint) => [
            mint,
            toMarket(
                a.token_prices[mint],
                a.h24_price_change_percentage?.[mint],
                a.total_reserve_in_usd?.[mint],
            ),
        ]),
    );
};

/** Native SOL is reported as a native coin; we key it by the wrapped-SOL mint Jupiter and quotes use. */
export const toHolding = (row: WalletBalanceRow): WalletHolding => ({
    mint:
        row.token_type === COINGECKO_NATIVE_TOKEN_TYPE
            ? NATIVE_MINT.toBase58()
            : row.address,
    symbol: row.symbol ?? null,
    name: row.name ?? null,
    decimals: row.decimals,
    balanceBaseUnits: BigInt(row.balance_raw),
    market: toMarket(
        row.price_usd,
        row.h24_price_change_percentage,
        row.total_reserve_in_usd,
    ),
});

export const holdingValue = (h: WalletHolding): bigint =>
    h.market
        ? valueUsdMicro(h.balanceBaseUnits, h.market.priceUsdScaled, h.decimals)
        : 0n;

/** Largest USD value first. */
export const byHoldingValueDesc = (a: WalletHolding, b: WalletHolding) => {
    const d = holdingValue(b) - holdingValue(a);
    return d === 0n ? 0 : d > 0n ? 1 : -1;
};

/** Native SOL and a wrapped-SOL account share a mint: one holding, balances summed. */
export const mergeByMint = (holdings: WalletHolding[]): WalletHolding[] => {
    const merged = new Map<string, WalletHolding>();
    for (const h of holdings) {
        const prior = merged.get(h.mint);
        merged.set(
            h.mint,
            prior
                ? {
                      ...prior,
                      balanceBaseUnits:
                          prior.balanceBaseUnits + h.balanceBaseUnits,
                      market: prior.market ?? h.market,
                  }
                : h,
        );
    }
    return [...merged.values()];
};

/**
 * A wallet's holdings as our payments can spend them: the native SOL row is SOL, and a
 * wrapped-SOL token account is dropped (the builders wrap from native lamports and Jupiter
 * unwraps it back, so the quote's funding check never counts it). Other duplicate mints merge.
 */
export const toHoldings = (rows: WalletBalanceRow[]): WalletHolding[] =>
    mergeByMint(
        rows
            .filter(
                (r) =>
                    r.token_type === COINGECKO_NATIVE_TOKEN_TYPE ||
                    r.address !== NATIVE_MINT.toBase58(),
            )
            .map(toHolding),
    );
