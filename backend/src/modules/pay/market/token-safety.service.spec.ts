import { NATIVE_MINT } from '@solana/spl-token';
import { SafetyLevel } from '../../../common/enums/market';
import type { CoinGeckoMarketService } from './market.service';
import { TokenSafetyService } from './token-safety.service';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const info = {
    mint: BONK,
    symbol: 'BONK',
    name: 'Bonk',
    imageUrl: null,
    gtScore: 80,
    mintAuthority: false,
    freezeAuthority: false,
    honeypot: false,
    top10Bps: 1_000,
};

const setup = (tokenInfo = jest.fn().mockResolvedValue(info)) => {
    const tokenMarkets = jest.fn().mockResolvedValue({
        [BONK]: {
            priceUsdScaled: 1n,
            change24hBps: 0,
            reserveUsdMicro: 10n ** 15n,
        },
    });
    const market = {
        tokenInfo,
        tokenMarkets,
    } as unknown as CoinGeckoMarketService;
    return { tokenInfo, tokenMarkets, service: new TokenSafetyService(market) };
};

describe('TokenSafetyService', () => {
    it('never calls CoinGecko for settlement assets', async () => {
        const { tokenInfo, service } = setup();
        const result = await service.assess(NATIVE_MINT.toBase58());
        expect(result.level).toBe(SafetyLevel.SAFE);
        expect(tokenInfo).not.toHaveBeenCalled();
    });

    it('combines token info with live market data', async () => {
        const { service } = setup();
        await expect(service.assess(BONK)).resolves.toMatchObject({
            level: SafetyLevel.SAFE,
            info,
        });
    });

    it('reuses market data the caller already has', async () => {
        const { tokenMarkets, service } = setup();
        const result = await service.assess(BONK, {
            priceUsdScaled: 1n,
            change24hBps: 2_000,
            reserveUsdMicro: null,
        });
        expect(result.level).toBe(SafetyLevel.CAUTION);
        expect(tokenMarkets).not.toHaveBeenCalled();
    });

    it('reports "Can\'t check" when token info is unavailable', async () => {
        const { service } = setup(
            jest.fn().mockRejectedValue(new Error('429')),
        );
        await expect(service.assess(BONK)).resolves.toMatchObject({
            level: SafetyLevel.UNKNOWN,
            info: null,
        });
    });
});
