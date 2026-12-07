import { ExcludedReason } from '../../../common/enums/market';
import type { WalletHolding } from '../market/market.port';
import {
    isPriced,
    toCandidate,
    toExcludedDto,
    toOptionDto,
} from './token-option';

const holding = (dollars: bigint, priced = true): WalletHolding => ({
    mint: 'm',
    symbol: 'M',
    name: 'Mint',
    decimals: 6,
    balanceBaseUnits: dollars * 1_000_000n,
    market: priced
        ? {
              priceUsdScaled: 10n ** 12n,
              change24hBps: -12,
              reserveUsdMicro: null,
          }
        : null,
});

describe('token-option', () => {
    it.each<[string, bigint, bigint | null, boolean]>([
        ['value exactly the bill covers', 20n, 20_000_000n, true],
        ['one micro-dollar short does not', 20n, 20_000_001n, false],
        ['no bill (preview) never covers', 1_000n, null, false],
    ])('%s', (_, dollars, remaining, covers) => {
        const h = holding(dollars);
        if (!isPriced(h)) throw new Error('priced');
        expect(toCandidate(h, remaining).covers).toBe(covers);
    });

    it('serialises integers as strings and keeps nulls', () => {
        const h = holding(3n);
        if (!isPriced(h)) throw new Error('priced');
        expect(toOptionDto(toCandidate(h, 1n))).toMatchObject({
            balanceBaseUnits: '3000000',
            priceUsdScaled: '1000000000000',
            valueUsdMicro: '3000000',
            change24hBps: -12,
            safety: null,
            premiumBps: null,
            reasons: [],
        });
    });

    it('explains an exclusion in words', () => {
        const unpriced = holding(1n, false);
        expect(isPriced(unpriced)).toBe(false);
        expect(toExcludedDto(unpriced, ExcludedReason.NO_PRICE)).toMatchObject({
            reason: ExcludedReason.NO_PRICE,
            reasonText: expect.any(String) as unknown,
            balanceBaseUnits: '1000000',
        });
    });
});
