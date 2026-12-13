import { HistoryRange, MARKET_DATA_SOURCE } from '../../../common/enums/market';
import { PayErrorCode } from '../../../common/enums/pay';
import type { MarketDataService } from '../market/market.port';
import type { TokenHistoryService } from '../market/token-history.service';
import { HistoryService } from './history.service';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';

const setup = (market: Record<string, unknown>) => {
    const candles = jest
        .fn()
        .mockResolvedValue([{ t: 10, o: 1n, h: 3n, l: 1n, c: 2n, v: 5n }]);
    const service = new HistoryService(
        { candles } as unknown as TokenHistoryService,
        {
            tokenMarkets: jest.fn().mockResolvedValue(market),
        } as unknown as MarketDataService,
    );
    return { service, candles };
};

describe('HistoryService', () => {
    it('returns candles as integer strings with the live price and move', async () => {
        const { service, candles } = setup({
            [BONK]: {
                priceUsdScaled: 7n,
                change24hBps: -120,
                reserveUsdMicro: null,
            },
        });
        const result = await service.historyOf(BONK, HistoryRange.MONTH);
        expect(candles).toHaveBeenCalledWith(BONK, HistoryRange.MONTH);
        expect(result).toMatchObject({
            mint: BONK,
            range: '30D',
            candles: [
                {
                    t: 10,
                    open: '1',
                    high: '3',
                    low: '1',
                    close: '2',
                    volumeUsdMicro: '5',
                },
            ],
            priceUsdScaled: '7',
            change24hBps: -120,
            priceScale: 12,
            source: MARKET_DATA_SOURCE,
        });
    });

    it('states an unpriced token as null, never zero', async () => {
        const { service } = setup({ [BONK]: null });
        const result = await service.historyOf(BONK, HistoryRange.DAY);
        expect(result.priceUsdScaled).toBeNull();
        expect(result.change24hBps).toBeNull();
    });

    it('rejects a mint that is not base58', async () => {
        const { service } = setup({});
        await expect(
            service.historyOf('not a mint', HistoryRange.DAY),
        ).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
    });
});
