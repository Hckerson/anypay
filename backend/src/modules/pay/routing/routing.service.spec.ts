import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { CacheService } from '../../../common/cache/cache.service';
import type { ReadinessService } from '../../../common/observability/readiness.service';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import { JupiterClient } from './jupiter.client';
import { RoutingService } from './routing.service';

/** Bodies recorded from one live read-only call each (see test/fixtures/jupiter). */
const fixture = (name: string): unknown =>
    JSON.parse(
        readFileSync(
            join(__dirname, '../../../../test/fixtures/jupiter', name),
            'utf8',
        ),
    );
const ORDER = fixture('order-exact-out.json');
const BUILD = fixture('build-exact-in.json');

const BASE = 'https://jupiter.test';
const KEY = 'test-key';
const SOL = 'So11111111111111111111111111111111111111112';
const TAKER = '2CUGpcFsdZh6tkRYWzHfaUCC2SWXwsykaHwg5kTpqznq';
/** USDC ATA of the vendor wallet the /build fixture was recorded for (Grr9…). */
const VENDOR_ATA = '8Ti6AMEkfZnFjKTa3kJw9mNsyjgKC5vwCxViqgViMj9S';

const json = (body: unknown, status = 200, headers?: HeadersInit) =>
    new Response(JSON.stringify(body), { status, headers });

const setup = (env: Record<string, string> = {}) => {
    const config = new ConfigService({
        JUPITER_API_BASE_URL: BASE,
        JUPITER_API_KEY: KEY,
        ...env,
    });
    const readiness = { register: jest.fn() } as unknown as ReadinessService;
    const cache = new CacheService(new ConfigService({}), readiness);
    return new RoutingService(new JupiterClient(config), cache);
};

const requested = (fetchMock: jest.SpyInstance, call = 0) => {
    const [url, init] = fetchMock.mock.calls[call] as [string, RequestInit];
    return {
        url: new URL(url),
        headers: init.headers as Record<string, string>,
    };
};

const rejection = async (promise: Promise<unknown>): Promise<PayError> => {
    const error: unknown = await promise.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(PayError);
    return error as PayError;
};

describe('RoutingService', () => {
    let fetchMock: jest.SpyInstance;

    beforeEach(() => {
        fetchMock = jest.spyOn(global, 'fetch');
        jest.spyOn(Logger.prototype, 'log').mockImplementation();
        jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    });

    afterEach(() => jest.restoreAllMocks());

    describe('quoteExactOut', () => {
        it('asks /order for exact USDC output and returns the input as bigint', async () => {
            fetchMock.mockResolvedValueOnce(json(ORDER));

            const quote = await setup().quoteExactOut({
                inputMint: SOL,
                outUsdcMinor: 1_000_000n,
                taker: TAKER,
            });

            const { url, headers } = requested(fetchMock);
            expect(`${url.origin}${url.pathname}`).toBe(
                `${BASE}/swap/v2/order`,
            );
            expect(Object.fromEntries(url.searchParams)).toEqual({
                inputMint: SOL,
                outputMint: USDC_MINT.MAINNET,
                amount: '1000000',
                swapMode: 'ExactOut',
                taker: TAKER,
            });
            expect(headers['x-api-key']).toBe(KEY);
            expect(quote).toEqual({
                inAmount: 17_871_330n,
                outUsdcMinor: 1_000_000n,
                route: {
                    router: 'jupiterz',
                    swapType: 'rfq',
                    priceImpactPct: '-0.00021210193092442253',
                    hops: [{ label: 'JupiterZ', percent: 100 }],
                },
            });
        });

        it('serves a repeat (mint, amount) from the 10 s cache', async () => {
            fetchMock.mockResolvedValueOnce(json(ORDER));
            const routing = setup();
            const input = {
                inputMint: SOL,
                outUsdcMinor: 1_000_000n,
                taker: TAKER,
            };

            const first = await routing.quoteExactOut(input);
            const second = await routing.quoteExactOut(input);

            expect(fetchMock).toHaveBeenCalledTimes(1);
            expect(second).toEqual(first);
        });

        it('rejects an order that ignored exact output', async () => {
            fetchMock.mockResolvedValueOnce(
                json({ ...(ORDER as object), swapMode: 'ExactIn' }),
            );

            const error = await rejection(
                setup().quoteExactOut({
                    inputMint: SOL,
                    outUsdcMinor: 1_000_000n,
                    taker: TAKER,
                }),
            );
            expect(error.code).toBe(PayErrorCode.ROUTE_UNAVAILABLE);
        });

        it.each([
            [
                'no route (400)',
                () => json({ error: 'Failed to get quotes' }, 400),
                PayErrorCode.ROUTE_UNAVAILABLE,
            ],
            [
                'a DNS blip',
                () => {
                    throw new TypeError('fetch failed');
                },
                PayErrorCode.ROUTING_UNAVAILABLE,
            ],
        ])(
            'tells %s apart, so a plan only re-picks a token on a real no-route',
            async (_label, respond, code) => {
                fetchMock.mockImplementationOnce(() =>
                    Promise.resolve().then(respond),
                );

                const error = await rejection(
                    setup().quoteExactOut({
                        inputMint: SOL,
                        outUsdcMinor: 2_000_000n,
                        taker: TAKER,
                    }),
                );
                expect(error.code).toBe(code);
            },
        );
    });

    describe('buildExactIn', () => {
        it('passes a sponsored payer and an accounts cap only when given', async () => {
            fetchMock.mockResolvedValueOnce(json(BUILD));

            await setup().buildExactIn({
                inputMint: SOL,
                inAmount: 18_050_044n,
                taker: TAKER,
                destinationTokenAccount: VENDOR_ATA,
                slippageBps: 100,
                payer: VENDOR_ATA,
                maxAccounts: 40,
            });

            const { url } = requested(fetchMock);
            expect(url.searchParams.get('payer')).toBe(VENDOR_ATA);
            expect(url.searchParams.get('maxAccounts')).toBe('40');
        });

        it('returns raw instructions and lookup tables from /build', async () => {
            fetchMock.mockResolvedValueOnce(json(BUILD));

            const build = await setup().buildExactIn({
                inputMint: SOL,
                inAmount: 18_050_044n,
                taker: TAKER,
                destinationTokenAccount: VENDOR_ATA,
                slippageBps: 100,
            });

            const { url } = requested(fetchMock);
            expect(url.pathname).toBe('/swap/v2/build');
            expect(Object.fromEntries(url.searchParams)).toEqual({
                inputMint: SOL,
                outputMint: USDC_MINT.MAINNET,
                amount: '18050044',
                taker: TAKER,
                destinationTokenAccount: VENDOR_ATA,
                slippageBps: '100',
            });
            expect(build.inAmount).toBe(18_050_044n);
            expect(build.outAmount).toBe(1_015_823n);
            expect(build.minOutAmount).toBe(1_005_665n);
            expect(build.instructions.computeBudget).toHaveLength(1);
            expect(build.instructions.setup).toHaveLength(4);
            expect(build.instructions.swap.programId).toBe(
                'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
            );
            expect(
                build.instructions.swap.accounts.map((a) => a.pubkey),
            ).toContain(VENDOR_ATA);
            expect(build.instructions.cleanup).not.toBeNull();
            expect(build.instructions.tip).toBeNull();
            expect(build.addressLookupTableAddresses).toEqual([
                '2L7GWmF1VNcc6njs71GAQ4XiafW8wLDcPcSsDtNP3r9u',
                'EMyPMBawgsAJ528GhvC4yfg96ixZzVeUN892FUospSpr',
                'CdASjXYwMVqf4PSq6j3uTrqDRKJoKEP6wtFLXhJYpUCi',
            ]);
        });
    });

    describe('failures', () => {
        const buildInput = {
            inputMint: SOL,
            inAmount: 1n,
            taker: TAKER,
            destinationTokenAccount: VENDOR_ATA,
            slippageBps: 100,
        };

        it('maps 429 to RATE_LIMITED with Retry-After', async () => {
            fetchMock.mockResolvedValueOnce(
                json({}, 429, { 'Retry-After': '9' }),
            );

            const error = await rejection(setup().buildExactIn(buildInput));
            expect(error.code).toBe(PayErrorCode.RATE_LIMITED);
            expect(error.retryAfter).toBe(9);
        });

        it.each([
            [
                'a 400 "Failed to get quotes"',
                () => json({ error: 'Failed to get quotes' }, 400),
            ],
            ['a malformed body', () => json({ inAmount: 12 })],
        ])(
            "maps %s (Jupiter's own answer) to ROUTE_UNAVAILABLE",
            async (_label, respond) => {
                fetchMock.mockImplementationOnce(() =>
                    Promise.resolve().then(respond),
                );

                const error = await rejection(setup().buildExactIn(buildInput));
                expect(error.code).toBe(PayErrorCode.ROUTE_UNAVAILABLE);
            },
        );

        it.each([
            ['a 500', () => json({ error: 'boom' }, 500)],
            ['a 503', () => json({}, 503)],
            [
                'a DNS failure',
                () => {
                    throw new TypeError('fetch failed', {
                        cause: Object.assign(
                            new Error('getaddrinfo ENOTFOUND'),
                            { code: 'ENOTFOUND' },
                        ),
                    });
                },
            ],
            [
                'a timeout',
                () => {
                    throw new DOMException(
                        'The operation was aborted due to timeout',
                        'TimeoutError',
                    );
                },
            ],
        ])(
            'maps %s (an outage, not "no route") to ROUTING_UNAVAILABLE',
            async (_label, respond) => {
                fetchMock.mockImplementationOnce(() =>
                    Promise.resolve().then(respond),
                );

                const error = await rejection(setup().buildExactIn(buildInput));
                expect(error.code).toBe(PayErrorCode.ROUTING_UNAVAILABLE);
            },
        );

        it('refuses to call Jupiter without an API key, as an outage', async () => {
            const error = await rejection(
                setup({ JUPITER_API_KEY: '' }).buildExactIn(buildInput),
            );
            expect(error.code).toBe(PayErrorCode.ROUTING_UNAVAILABLE);
            expect(fetchMock).not.toHaveBeenCalled();
        });
    });
});
