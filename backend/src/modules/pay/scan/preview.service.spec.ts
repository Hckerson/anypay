import { Keypair } from '@solana/web3.js';
import { ExcludedReason, SafetyLevel } from '../../../common/enums/market';
import { PayErrorCode } from '../../../common/enums/pay';
import type { TokenSafetyService } from '../market/token-safety.service';
import type { MarketDataService, WalletHolding } from '../market/market.port';
import { PreviewService } from './preview.service';

const address = Keypair.generate().publicKey.toBase58();
const usd = (mint: string, dollars: bigint, priced = true): WalletHolding => ({
    mint,
    symbol: mint,
    name: mint,
    decimals: 6,
    balanceBaseUnits: dollars * 1_000_000n,
    market: priced
        ? {
              priceUsdScaled: 10n ** 12n,
              change24hBps: null,
              reserveUsdMicro: null,
          }
        : null,
});

const setup = (held: WalletHolding[]) => {
    const assess = jest.fn().mockResolvedValue({
        level: SafetyLevel.SAFE,
        reasons: [],
        info: null,
    });
    const market = { walletBalances: jest.fn().mockResolvedValue(held) };
    const service = new PreviewService(
        market as unknown as MarketDataService,
        { assess } as unknown as TokenSafetyService,
    );
    return { service, assess, market };
};

describe('PreviewService', () => {
    it('lists priced tokens by value, totals them, and excludes the unpriced', async () => {
        const { service } = setup([
            usd('a', 5n),
            usd('b', 50n),
            usd('c', 9n, false),
        ]);
        const result = await service.scan({ address });
        expect(result.tokens.map((t) => t.mint)).toEqual(['b', 'a']);
        expect(result.totalValueUsdMicro).toBe('55000000');
        expect(result.excluded).toEqual([
            expect.objectContaining({
                mint: 'c',
                reason: ExcludedReason.NO_PRICE,
            }),
        ]);
    });

    it('is read-only: nothing covers, since there is no invoice', async () => {
        const { service } = setup([usd('a', 1_000n)]);
        const result = await service.scan({ address });
        expect(result.tokens[0]).toMatchObject({
            covers: false,
            premiumBps: null,
            safety: SafetyLevel.SAFE,
        });
    });

    it('checks safety for at most the top 8 by value', async () => {
        const { service, assess } = setup(
            Array.from({ length: 11 }, (_, i) => usd(`t${i}`, BigInt(i + 1))),
        );
        await service.scan({ address });
        expect(assess).toHaveBeenCalledTimes(8);
    });

    it('rejects an address that is not a public key', async () => {
        const { service, market } = setup([]);
        await expect(service.scan({ address: 'nope' })).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
        expect(market.walletBalances).not.toHaveBeenCalled();
    });
});
