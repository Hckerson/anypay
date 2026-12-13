import { z } from 'zod';
import { isDecimal } from '../../../lib/money';

/** A CoinGecko decimal. The client keeps every JSON number as its source text, so none passes through a float. */
const decimal = z.string().refine(isDecimal);

/** A percentage change, which may be negative. */
const signedDecimal = z
    .string()
    .refine((v) => isDecimal(v.startsWith('-') ? v.slice(1) : v));

/** A per-mint field: missing or malformed is null, so one bad mint is unpriced, not the batch (BR-6). */
const perMint = (schema: z.ZodString) =>
    schema
        .nullish()
        .transform((v) => v ?? null)
        .catch(null);

const perMintDecimal = perMint(decimal);
const perMintChange = perMint(signedDecimal);

/** `GET /simple/price`: `{ [coinId]: { [vsCurrency]: decimal } }`. */
export const simplePriceSchema = z.record(
    z.string(),
    z.record(z.string(), decimal),
);

/** `GET /onchain/simple/networks/solana/token_price/{addresses}`; unknown addresses are absent from each map. */
export const tokenPriceSchema = z.object({
    data: z.object({
        attributes: z.object({
            token_prices: z.record(z.string(), perMintDecimal),
            h24_price_change_percentage: z
                .record(z.string(), perMintChange)
                .optional(),
            total_reserve_in_usd: z
                .record(z.string(), perMintDecimal)
                .optional(),
        }),
    }),
});

/** `GET /onchain/wallets/{address}/balances?networks=solana`. */
export const walletBalancesSchema = z.object({
    data: z.object({
        attributes: z.object({
            balances: z.array(
                z.object({
                    address: z.string(),
                    token_type: z.string(),
                    name: z.string().nullish(),
                    symbol: z.string().nullish(),
                    decimals: z.coerce.number().int().nonnegative(),
                    balance_raw: z.string().regex(/^\d+$/),
                    price_usd: perMintDecimal,
                    h24_price_change_percentage: perMintChange,
                    total_reserve_in_usd: perMintDecimal,
                }),
            ),
        }),
    }),
});

/** `GET /onchain/networks/solana/tokens/{address}/info` (holders is Beta, so every safety field is optional). */
export const tokenInfoSchema = z.object({
    data: z.object({
        attributes: z.object({
            address: z.string(),
            name: z.string().nullish(),
            symbol: z.string().nullish(),
            image_url: z.string().nullish(),
            gt_score: perMintDecimal,
            mint_authority: z.string().nullish(),
            freeze_authority: z.string().nullish(),
            is_honeypot: z.union([z.boolean(), z.string()]).nullish(),
            holders: z
                .object({
                    distribution_percentage: z
                        .object({ top_10: perMintDecimal })
                        .partial()
                        .nullish(),
                })
                .partial()
                .nullish(),
        }),
    }),
});

/** `GET /onchain/networks/solana/tokens/{address}/ohlcv/{timeframe}`: `[unix s, open, high, low, close, volume USD]` rows. */
export const ohlcvSchema = z.object({
    data: z.object({
        attributes: z.object({
            ohlcv_list: z.array(
                z.tuple([
                    z.coerce.number().int().nonnegative(),
                    decimal,
                    decimal,
                    decimal,
                    decimal,
                    decimal,
                ]),
            ),
        }),
    }),
});

export type SimplePrice = z.infer<typeof simplePriceSchema>;
export type TokenPriceBody = z.infer<typeof tokenPriceSchema>;
export type WalletBalancesBody = z.infer<typeof walletBalancesSchema>;
export type WalletBalanceRow =
    WalletBalancesBody['data']['attributes']['balances'][number];
export type TokenInfoBody = z.infer<typeof tokenInfoSchema>;
export type OhlcvBody = z.infer<typeof ohlcvSchema>;
