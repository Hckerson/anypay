import { NATIVE_MINT } from '@solana/spl-token';
import type { CacheService } from '../../../common/cache/cache.service';
import type { CoinGeckoClient } from './coingecko.client';
import { CoinGeckoMarketService } from './market.service';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const JUP = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';

const memoryCache = () => {
    const store = new Map<string, string>();
    return {
        store,
        cache: {
            getJson: jest.fn((k: string) => {
                const v = store.get(k);
                return Promise.resolve(v === undefined ? null : JSON.parse(v));
            }),
            setJson: jest.fn((k: string, v: unknown) => {
                store.set(k, JSON.stringify(v));
                return Promise.resolve();
            }),
        } as unknown as CacheService,
    };
};

const priceBody = (prices: Record<string, string>) => ({
    data: { attributes: { token_prices: prices } },
});

describe('CoinGeckoMarketService', () => {
    it('caches FX and returns scaled bigints', async () => {
        const get = jest.fn().mockResolvedValue({
            'usd-coin': { ngn: '1500', usd: '1', eur: '0.9', gbp: '0.8' },
        });
        const { cache } = memoryCache();
        const service = new CoinGeckoMarketService(
            { get } as unknown as CoinGeckoClient,
            cache,
        );

        const first = await service.fxRates();
        const second = await service.fxRates();
        expect(first.NGN).toBe(1_500_000_000n);
        expect(second).toEqual(first);
        expect(get).toHaveBeenCalledTimes(1);
        expect(get).toHaveBeenCalledWith(
            '/simple/price',
            { ids: 'usd-coin', vs_currencies: 'ngn,usd,eur,gbp' },
            expect.anything(),
        );
    });

    it('fetches only uncached mints, and caches "no price" too', async () => {
        const get = jest
            .fn()
            .mockResolvedValueOnce(priceBody({ [BONK]: '0.00002' }))
            .mockResolvedValueOnce(priceBody({ [JUP]: '0.5' }));
        const { cache } = memoryCache();
        const service = new CoinGeckoMarketService(
            { get } as unknown as CoinGeckoClient,
            cache,
        );

        expect(await service.tokenPrices([BONK, 'unknown'])).toEqual({
            [BONK]: 20_000_000n,
            unknown: null,
        });
        expect(await service.tokenPrices([BONK, JUP, 'unknown'])).toEqual({
            [BONK]: 20_000_000n,
            [JUP]: 500_000_000_000n,
            unknown: null,
        });
        expect(get).toHaveBeenCalledTimes(2);
        expect(get).toHaveBeenLastCalledWith(
            expect.stringContaining(`/token_price/${JUP}`),
            expect.anything(),
            expect.anything(),
        );
    });

    it('treats a cache outage as a miss, never as data', async () => {
        const get = jest.fn().mockResolvedValue(priceBody({ [BONK]: '1' }));
        const broken = {
            getJson: jest.fn().mockRejectedValue(new Error('down')),
            setJson: jest.fn().mockRejectedValue(new Error('down')),
        } as unknown as CacheService;
        const service = new CoinGeckoMarketService(
            { get } as unknown as CoinGeckoClient,
            broken,
        );
        await expect(service.tokenPrices([BONK])).resolves.toEqual({
            [BONK]: 1_000_000_000_000n,
        });
    });

    it('propagates CoinGecko failures instead of inventing a price', async () => {
        const get = jest.fn().mockRejectedValue(new Error('outage'));
        const { cache } = memoryCache();
        const service = new CoinGeckoMarketService(
            { get } as unknown as CoinGeckoClient,
            cache,
        );
        await expect(service.tokenPrices([BONK])).rejects.toThrow('outage');
        await expect(service.fxRates()).rejects.toThrow('outage');
    });

    it('returns wallet holdings largest value first, dropping empty balances', async () => {
        const balance = (
            address: string,
            raw: string,
            price: string | null,
        ) => ({
            address,
            token_type: 'spl',
            name: null,
            symbol: null,
            decimals: 6,
            balance_raw: raw,
            price_usd: price,
            h24_price_change_percentage: null,
            total_reserve_in_usd: null,
        });
        const get = jest.fn().mockResolvedValue({
            data: {
                attributes: {
                    balances: [
                        balance('small', '1000000', '1'),
                        balance('empty', '0', '1'),
                        balance('big', '5000000', '2'),
                        balance('unpriced', '9', null),
                    ],
                },
            },
        });
        const { cache } = memoryCache();
        const service = new CoinGeckoMarketService(
            { get } as unknown as CoinGeckoClient,
            cache,
        );

        const holdings = await service.walletBalances('wallet');
        expect(holdings.map((h) => h.mint)).toEqual([
            'big',
            'small',
            'unpriced',
        ]);
        // Second read comes from the cache, bigints intact.
        const again = await service.walletBalances('wallet');
        expect(again[0].balanceBaseUnits).toBe(5_000_000n);
        expect(get).toHaveBeenCalledTimes(1);
    });

    it('returns one SOL holding, the native balance, when a wrapped-SOL account exists too', async () => {
        const sol = NATIVE_MINT.toBase58();
        const row = (tokenType: string, raw: string) => ({
            address: sol,
            token_type: tokenType,
            name: 'Solana',
            symbol: 'SOL',
            decimals: 9,
            balance_raw: raw,
            price_usd: '150',
            h24_price_change_percentage: null,
            total_reserve_in_usd: null,
        });
        const get = jest.fn().mockResolvedValue({
            data: {
                attributes: {
                    balances: [
                        row('native', '5000000000'),
                        row('spl', '7000000000'),
                    ],
                },
            },
        });
        const service = new CoinGeckoMarketService(
            { get } as unknown as CoinGeckoClient,
            memoryCache().cache,
        );
        const holdings = await service.walletBalances('wallet');
        expect(holdings).toHaveLength(1);
        expect(holdings[0]).toMatchObject({
            mint: sol,
            balanceBaseUnits: 5_000_000_000n,
        });
    });

    it('caches an unknown token (404) as null', async () => {
        const find = jest.fn().mockResolvedValue(null);
        const { cache } = memoryCache();
        const service = new CoinGeckoMarketService(
            { find } as unknown as CoinGeckoClient,
            cache,
        );
        await expect(service.tokenInfo(BONK)).resolves.toBeNull();
        await expect(service.tokenInfo(BONK)).resolves.toBeNull();
        expect(find).toHaveBeenCalledTimes(1);
    });
});
