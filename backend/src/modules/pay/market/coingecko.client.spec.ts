import type { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { CoinGeckoClient } from './coingecko.client';

const env: Record<string, string | undefined> = {
    COINGECKO_API_KEY: 'test-key',
    COINGECKO_API_BASE_URL: 'https://cg.test/api/v3/',
};
const config = {
    get: (k: string) => env[k],
    getOrThrow: (k: string) => env[k],
} as unknown as ConfigService;
const schema = z.object({ price: z.string() });

const reply = (
    status: number,
    body: string,
    headers: Record<string, string> = {},
) =>
    jest
        .spyOn(global, 'fetch')
        .mockResolvedValue(new Response(body, { status, headers }));

const code = (promise: Promise<unknown>) =>
    promise.then(
        () => null,
        (e: unknown) => (e instanceof PayError ? e.code : e),
    );

describe('CoinGeckoClient', () => {
    const client = new CoinGeckoClient(config);
    afterEach(() => jest.restoreAllMocks());

    it('sends the key header and keeps JSON numbers as exact text', async () => {
        const fetch = reply(200, '{"price": 0.000023456789012345678}');
        await expect(
            client.get('/simple/price', { ids: 'x' }, schema),
        ).resolves.toEqual({
            price: '0.000023456789012345678',
        });
        const [url, init] = fetch.mock.calls[0];
        expect(url).toBe('https://cg.test/api/v3/simple/price?ids=x');
        expect(
            (init?.headers as Record<string, string>)['x-cg-pro-api-key'],
        ).toBe('test-key');
    });

    it('sends a demo key under the demo header on the public host', async () => {
        const demo = new CoinGeckoClient({
            get: (k: string) => env[k],
            getOrThrow: (k: string) =>
                k === 'COINGECKO_API_BASE_URL'
                    ? 'https://api.coingecko.com/api/v3'
                    : env[k],
        } as unknown as ConfigService);
        const fetch = reply(200, '{"price": 1}');
        await demo.get('/simple/price', {}, schema);
        const headers = fetch.mock.calls[0][1]?.headers as Record<
            string,
            string
        >;
        expect(headers['x-cg-demo-api-key']).toBe('test-key');
        expect(headers['x-cg-pro-api-key']).toBeUndefined();
    });

    it('maps 429 to RATE_LIMITED with Retry-After', async () => {
        reply(429, '{}', { 'retry-after': '7' });
        const error = await client
            .get('/x', {}, schema)
            .catch((e: unknown) => e);
        expect(error).toBeInstanceOf(PayError);
        expect((error as PayError).code).toBe(PayErrorCode.RATE_LIMITED);
        expect((error as PayError).retryAfter).toBe(7);
    });

    it('refuses outages and unexpected bodies (no fallback data)', async () => {
        reply(500, 'oops');
        await expect(code(client.get('/x', {}, schema))).resolves.toBe(
            PayErrorCode.PRICE_UNAVAILABLE,
        );
        reply(200, '{"price": {"nested": true}}');
        await expect(code(client.get('/x', {}, schema))).resolves.toBe(
            PayErrorCode.PRICE_UNAVAILABLE,
        );
        jest.spyOn(global, 'fetch').mockRejectedValue(new TypeError('network'));
        await expect(code(client.get('/x', {}, schema))).resolves.toBe(
            PayErrorCode.PRICE_UNAVAILABLE,
        );
    });

    it('resolves a 404 to null only through find()', async () => {
        reply(404, '{}');
        await expect(client.find('/x', {}, schema)).resolves.toBeNull();
        reply(404, '{}');
        await expect(code(client.get('/x', {}, schema))).resolves.toBe(
            PayErrorCode.PRICE_UNAVAILABLE,
        );
    });

    it('never calls out without a key', async () => {
        const fetch = jest.spyOn(global, 'fetch');
        const keyless = new CoinGeckoClient({
            get: () => undefined,
            getOrThrow: (k: string) => env[k],
        } as unknown as ConfigService);
        await expect(code(keyless.get('/x', {}, schema))).resolves.toBe(
            PayErrorCode.PRICE_UNAVAILABLE,
        );
        expect(fetch).not.toHaveBeenCalled();
    });
});
