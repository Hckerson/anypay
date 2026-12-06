import { formatFiat, shortAddress } from './fiat';

describe('formatFiat', () => {
    it('formats minor units with the currency symbol', () => {
        expect(formatFiat(2_500_000n, 'NGN', 2)).toBe('₦25,000.00');
        expect(formatFiat(1_250n, 'GBP', 2)).toBe('£12.50');
        expect(formatFiat(5n, 'USD', 2)).toBe('$0.05');
    });

    it('keeps every digit of large amounts', () => {
        expect(formatFiat(123_456_789_012_345_678_99n, 'USD', 2)).toBe(
            '$123,456,789,012,345,678.99',
        );
    });
});

describe('shortAddress', () => {
    it('elides the middle of a long address', () => {
        expect(
            shortAddress('7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU'),
        ).toBe('7xKX…gAsU');
        expect(shortAddress('short')).toBe('short');
    });
});
