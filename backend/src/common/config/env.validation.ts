import { z } from 'zod';
import { DEFAULT_FRONTEND_URL, DEFAULT_PORT, NodeEnv } from '../enums/env';
import {
    DEFAULT_ADMIN_PORT,
    DEFAULT_SERVICE_NAME,
} from '../enums/observability';
import { DEFAULT_THROTTLE_LIMIT } from '../enums/cache';
import { CRON_SECRET_MIN_LENGTH } from '../enums/auth';
import {
    DEFAULT_LIVE_ENABLED,
    DEFAULT_QUOTE_TTL_MS,
    DEFAULT_SLIPPAGE_BPS,
    DEFAULT_VERIFY_WINDOW_MS,
} from '../enums/pay';
import { BPS_DENOMINATOR } from '../enums/money';
import { DEFAULT_JUPITER_API_BASE_URL } from '../enums/external';
import { DEFAULT_COINGECKO_API_BASE_URL } from '../enums/coingecko';
import { DEFAULT_PUBLIC_API_URL } from '../enums/actions';
import { sponsorEnv } from './sponsor-env';
import { blankAsAbsent } from './env-preprocess';

const requiredSecret = z.preprocess(blankAsAbsent, z.string().min(1));

const envSchema = z
    .object({
        DATABASE_URL: requiredSecret,
        JWT_PRIVATE_KEY: requiredSecret,
        JWT_PUBLIC_KEY: requiredSecret,
        NODE_ENV: z.preprocess(
            blankAsAbsent,
            z.enum(NodeEnv).default(NodeEnv.DEVELOPMENT),
        ),
        PORT: z.preprocess(
            blankAsAbsent,
            z.coerce.number().int().positive().default(DEFAULT_PORT),
        ),
        ADMIN_PORT: z.preprocess(
            blankAsAbsent,
            z.coerce.number().int().positive().default(DEFAULT_ADMIN_PORT),
        ),
        FRONTEND_URL: z.preprocess(
            blankAsAbsent,
            z.url().default(DEFAULT_FRONTEND_URL),
        ),
        REDIS_URL: z.preprocess(blankAsAbsent, z.url().optional()),
        THROTTLE_LIMIT: z.preprocess(
            blankAsAbsent,
            z.coerce.number().int().positive().default(DEFAULT_THROTTLE_LIMIT),
        ),
        OTEL_SERVICE_NAME: z.preprocess(
            blankAsAbsent,
            z.string().min(1).default(DEFAULT_SERVICE_NAME),
        ),
        OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: z.preprocess(
            blankAsAbsent,
            z.url().optional(),
        ),
        LIVE_ENABLED: z.preprocess(
            blankAsAbsent,
            z.stringbool().default(DEFAULT_LIVE_ENABLED),
        ),
        QUOTE_TTL_MS: z.preprocess(
            blankAsAbsent,
            z.coerce.number().int().positive().default(DEFAULT_QUOTE_TTL_MS),
        ),
        SLIPPAGE_BPS: z.preprocess(
            blankAsAbsent,
            z.coerce
                .number()
                .int()
                .nonnegative()
                .max(BPS_DENOMINATOR)
                .default(DEFAULT_SLIPPAGE_BPS),
        ),
        JUPITER_API_BASE_URL: z.preprocess(
            blankAsAbsent,
            z.url().default(DEFAULT_JUPITER_API_BASE_URL),
        ),
        JUPITER_API_KEY: z.preprocess(blankAsAbsent, z.string().optional()),
        COINGECKO_API_BASE_URL: z.preprocess(
            blankAsAbsent,
            z.url().default(DEFAULT_COINGECKO_API_BASE_URL),
        ),
        COINGECKO_API_KEY: z.preprocess(blankAsAbsent, z.string().optional()),
        PUBLIC_API_URL: z.preprocess(
            blankAsAbsent,
            z.url().default(DEFAULT_PUBLIC_API_URL),
        ),
        ...sponsorEnv,
        SOLANA_DEVNET_RPC_URL: z.preprocess(blankAsAbsent, z.url().optional()),
        SOLANA_MAINNET_RPC_URL: z.preprocess(blankAsAbsent, z.url().optional()),
        CRON_SECRET: z.preprocess(
            blankAsAbsent,
            z.string().min(CRON_SECRET_MIN_LENGTH).optional(),
        ),
        // Wallet addresses that sign in as ADMIN, comma-separated. Empty means none.
        ADMIN_WALLETS: z.preprocess(
            blankAsAbsent,
            z
                .string()
                .default('')
                .transform((list) =>
                    list
                        .split(',')
                        .map((address) => address.trim())
                        .filter(Boolean),
                ),
        ),
        VERIFY_WINDOW_MS: z.preprocess(
            blankAsAbsent,
            z.coerce
                .number()
                .int()
                .positive()
                .default(DEFAULT_VERIFY_WINDOW_MS),
        ),
    })
    .refine((data) => data.ADMIN_PORT !== data.PORT, {
        path: ['ADMIN_PORT'],
        message: 'ADMIN_PORT must differ from PORT',
    })
    // Without the key every price and FX read is PRICE_UNAVAILABLE, so production refuses to boot.
    .refine(
        (data) =>
            data.NODE_ENV !== NodeEnv.PRODUCTION ||
            data.COINGECKO_API_KEY !== undefined,
        {
            path: ['COINGECKO_API_KEY'],
            message: 'COINGECKO_API_KEY is required in production',
        },
    )
    // Sign-in nonces, the relayer's cap and the throttler live in Redis; per-instance memory
    // would let a nonce miss on another instance and the limits fail open. Dev and test keep memory.
    .refine(
        (data) =>
            data.NODE_ENV !== NodeEnv.PRODUCTION ||
            data.REDIS_URL !== undefined,
        {
            path: ['REDIS_URL'],
            message: 'REDIS_URL is required in production',
        },
    );

export const validateEnv = (
    config: Record<string, unknown>,
): Record<string, unknown> => {
    const parsed = envSchema.safeParse(config);

    if (!parsed.success) {
        const detail = parsed.error.issues
            .map((issue) => `  ${issue.path.join('.')} — ${issue.message}`)
            .join('\n');
        throw new Error(`Invalid environment configuration:\n${detail}`);
    }

    return { ...config, ...parsed.data };
};
