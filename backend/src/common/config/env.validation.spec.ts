import { validateEnv } from './env.validation';
import { DEFAULT_FRONTEND_URL, DEFAULT_PORT, NodeEnv } from '../enums/env';
import {
    DEFAULT_ADMIN_PORT,
    DEFAULT_SERVICE_NAME,
} from '../enums/observability';
import { DEFAULT_THROTTLE_LIMIT } from '../enums/cache';
import { Keypair } from '@solana/web3.js';
import { encodeBase58 } from '../../lib/base58';
import {
    DEFAULT_RELAYER_MIN_LAMPORTS,
    DEFAULT_SPONSOR_BUDGET_LAMPORTS_PER_HOUR,
    DEFAULT_SPONSOR_CAP_PER_HOUR,
} from '../enums/sponsor';

const complete = {
    DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/app',
    JWT_PRIVATE_KEY: 'private',
    JWT_PUBLIC_KEY: 'public',
};

describe('environment validation', () => {
    it('refuses to boot without the signing key', () => {
        expect(() =>
            validateEnv({ ...complete, JWT_PRIVATE_KEY: undefined }),
        ).toThrow(/JWT_PRIVATE_KEY/);
    });

    it('refuses to boot without the verifying key', () => {
        expect(() =>
            validateEnv({ ...complete, JWT_PUBLIC_KEY: undefined }),
        ).toThrow(/JWT_PUBLIC_KEY/);
    });

    it('treats a blank key as absent rather than as a value', () => {
        expect(() =>
            validateEnv({ ...complete, JWT_PRIVATE_KEY: '   ' }),
        ).toThrow(/JWT_PRIVATE_KEY/);
    });

    it('fills the defaults a local run can do without', () => {
        const parsed = validateEnv(complete);

        expect(parsed.PORT).toBe(DEFAULT_PORT);
        expect(parsed.ADMIN_PORT).toBe(DEFAULT_ADMIN_PORT);
        expect(parsed.FRONTEND_URL).toBe(DEFAULT_FRONTEND_URL);
        expect(parsed.NODE_ENV).toBe(NodeEnv.DEVELOPMENT);
        expect(parsed.REDIS_URL).toBeUndefined();
        expect(parsed.THROTTLE_LIMIT).toBe(DEFAULT_THROTTLE_LIMIT);
        expect(parsed.OTEL_SERVICE_NAME).toBe(DEFAULT_SERVICE_NAME);
        expect(parsed.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT).toBeUndefined();
    });

    it('keeps values the environment did supply', () => {
        const parsed = validateEnv({
            ...complete,
            PORT: '8080',
            ADMIN_PORT: '9090',
            NODE_ENV: 'production',
            COINGECKO_API_KEY: 'cg-key',
            REDIS_URL: 'redis://localhost:6379',
            THROTTLE_LIMIT: '250',
            OTEL_SERVICE_NAME: 'custom-api',
            OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: 'http://jaeger:4318/v1/traces',
        });

        expect(parsed.PORT).toBe(8080);
        expect(parsed.ADMIN_PORT).toBe(9090);
        expect(parsed.NODE_ENV).toBe(NodeEnv.PRODUCTION);
        expect(parsed.REDIS_URL).toBe('redis://localhost:6379');
        expect(parsed.THROTTLE_LIMIT).toBe(250);
        expect(parsed.OTEL_SERVICE_NAME).toBe('custom-api');
        expect(parsed.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT).toBe(
            'http://jaeger:4318/v1/traces',
        );
    });

    it('refuses to boot in production without the CoinGecko key', () => {
        expect(() =>
            validateEnv({ ...complete, NODE_ENV: 'production' }),
        ).toThrow(/COINGECKO_API_KEY/);
        expect(() =>
            validateEnv({
                ...complete,
                NODE_ENV: 'production',
                COINGECKO_API_KEY: '  ',
            }),
        ).toThrow(/COINGECKO_API_KEY/);
        expect(validateEnv(complete).COINGECKO_API_KEY).toBeUndefined();
    });

    it('refuses to boot in production without Redis, sponsoring or not; dev keeps memory', () => {
        const prod = {
            ...complete,
            NODE_ENV: 'production',
            COINGECKO_API_KEY: 'key',
        };
        expect(() => validateEnv({ ...prod, SPONSOR_ENABLED: 'true' })).toThrow(
            /REDIS_URL/,
        );
        expect(
            validateEnv({
                ...prod,
                SPONSOR_ENABLED: 'true',
                REDIS_URL: 'redis://localhost:6379',
            }).SPONSOR_ENABLED,
        ).toBe(true);
        expect(() => validateEnv(prod)).toThrow(/REDIS_URL/);
        expect(
            validateEnv({ ...prod, REDIS_URL: 'redis://localhost:6379' })
                .SPONSOR_ENABLED,
        ).toBe(false);
        expect(
            validateEnv({ ...complete, SPONSOR_ENABLED: 'true' })
                .SPONSOR_ENABLED,
        ).toBe(true);
    });

    it('splits ADMIN_WALLETS on commas and defaults to none', () => {
        expect(validateEnv(complete).ADMIN_WALLETS).toEqual([]);
        expect(
            validateEnv({ ...complete, ADMIN_WALLETS: ' aaa, ,bbb ' })
                .ADMIN_WALLETS,
        ).toEqual(['aaa', 'bbb']);
    });

    it('keeps sponsoring off by default, with no relayer key needed', () => {
        const parsed = validateEnv(complete);
        expect(parsed.SPONSOR_ENABLED).toBe(false);
        expect(parsed.RELAYER_SECRET_KEY_DEVNET).toBeUndefined();
        expect(parsed.SPONSOR_CAP_PER_HOUR).toBe(DEFAULT_SPONSOR_CAP_PER_HOUR);
        expect(parsed.RELAYER_MIN_LAMPORTS).toBe(DEFAULT_RELAYER_MIN_LAMPORTS);
        expect(parsed.SPONSOR_BUDGET_LAMPORTS_PER_HOUR).toBe(
            DEFAULT_SPONSOR_BUDGET_LAMPORTS_PER_HOUR,
        );
    });

    it('accepts a relayer key and refuses a malformed one without echoing it', () => {
        const key = encodeBase58(Keypair.generate().secretKey);
        expect(
            validateEnv({ ...complete, RELAYER_SECRET_KEY_MAINNET: key })
                .RELAYER_SECRET_KEY_MAINNET,
        ).toBe(key);
        const leak = 'not-a-real-secret-0OIl';
        expect(() =>
            validateEnv({ ...complete, RELAYER_SECRET_KEY_DEVNET: leak }),
        ).toThrow(/RELAYER_SECRET_KEY_DEVNET/);
        expect(() =>
            validateEnv({ ...complete, RELAYER_SECRET_KEY_DEVNET: leak }),
        ).not.toThrow(new RegExp(leak));
    });

    it('rejects a frontend URL that is not a URL', () => {
        expect(() =>
            validateEnv({ ...complete, FRONTEND_URL: 'not-a-url' }),
        ).toThrow(/FRONTEND_URL/);
    });

    it('rejects ADMIN_PORT equal to PORT', () => {
        expect(() =>
            validateEnv({ ...complete, PORT: '5000', ADMIN_PORT: '5000' }),
        ).toThrow(/ADMIN_PORT/);
    });

    it('rejects a malformed REDIS_URL or OTLP traces endpoint', () => {
        expect(() =>
            validateEnv({ ...complete, REDIS_URL: 'not-a-url' }),
        ).toThrow(/REDIS_URL/);
        expect(() =>
            validateEnv({
                ...complete,
                OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: 'not-a-url',
            }),
        ).toThrow(/OTEL_EXPORTER_OTLP_TRACES_ENDPOINT/);
    });
});
