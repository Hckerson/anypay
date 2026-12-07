import {
    INVALID_DECIMAL,
    INVALID_DIVISION,
    INVALID_SCALE,
} from '../common/enums/money';
import {
    ceilDiv,
    decimalToScaled,
    fiatToUsdcMinor,
    isDecimal,
    premiumBps,
    usdcToTokenBaseUnits,
} from './money';

const SOL_PRICE = 150n * 10n ** 12n;

describe('decimalToScaled', () => {
    it.each<[string | number, number, bigint]>([
        ['1550', 0, 1550n],
        ['1550', 6, 1_550_000_000n],
        [1550, 12, 1_550_000_000_000_000n],
        ['0', 9, 0n],
        [0, 6, 0n],
        ['1550.123456', 6, 1_550_123_456n],
        ['1550.12', 6, 1_550_120_000n],
        ['1550.1234567', 6, 1_550_123_456n],
        ['1550.9999999', 6, 1_550_999_999n],
        ['1550.99', 0, 1550n],
        ['0.000000123', 9, 123n],
        ['0.000000123', 6, 0n],
        ['0.000000123', 12, 123_000n],
        ['.5', 6, 500_000n],
        ['007.50', 6, 7_500_000n],
        ['1.23e-7', 12, 123_000n],
        ['1.23e-7', 9, 123n],
        ['1.23e-7', 6, 0n],
        ['1E+3', 0, 1000n],
        ['1E+3', 6, 1_000_000_000n],
        ['2.5e2', 0, 250n],
        [1.23e-7, 12, 123_000n],
        [1e21, 0, 10n ** 21n],
        [0.1, 6, 100_000n],
        ['1e100', 0, 10n ** 100n],
        ['1e-100', 6, 0n],
    ])('parses %p at scale %p to %p', (value, scale, expected) => {
        expect(decimalToScaled(value, scale)).toBe(expected);
    });

    it.each<string | number>([
        '',
        ' ',
        '-1',
        '-0.5',
        '+1',
        '1.2.3',
        'abc',
        '1e',
        'e5',
        '.',
        '1,000',
        ' 1',
        'NaN',
        'Infinity',
        '1e101',
        '1e-101',
        '1e999999999',
        -1,
        NaN,
        Infinity,
        -Infinity,
    ])('rejects %p', (value) => {
        expect(() => decimalToScaled(value, 6)).toThrow(INVALID_DECIMAL);
    });

    it.each([-1, 1.5, NaN])('rejects scale %p', (scale) => {
        expect(() => decimalToScaled('1', scale)).toThrow(INVALID_SCALE);
    });
});

describe('isDecimal', () => {
    it.each(['0', '1.5', '.5', '1.2e-7'])('accepts %p', (value) => {
        expect(isDecimal(value)).toBe(true);
    });

    it.each(['', 'NaN', 'N/A', '-0.5', '1e101'])('rejects %p', (value) => {
        expect(isDecimal(value)).toBe(false);
    });
});

describe('ceilDiv', () => {
    it.each<[bigint, bigint, bigint]>([
        [0n, 7n, 0n],
        [14n, 7n, 2n],
        [15n, 7n, 3n],
        [1n, 7n, 1n],
    ])('ceil(%p / %p) = %p', (a, b, expected) => {
        expect(ceilDiv(a, b)).toBe(expected);
    });

    it.each<[bigint, bigint]>([
        [-1n, 7n],
        [1n, 0n],
        [1n, -7n],
    ])('rejects %p / %p', (a, b) => {
        expect(() => ceilDiv(a, b)).toThrow(INVALID_DIVISION);
    });
});

describe('fiatToUsdcMinor', () => {
    it.each<[string, bigint, number, bigint, bigint]>([
        [
            'worked example: ₦25,000 at ₦1550',
            2_500_000n,
            2,
            1_550_000_000n,
            16_129_033n,
        ],
        [
            'exact division does not round up',
            155_000n,
            2,
            1_550_000_000n,
            1_000_000n,
        ],
        ['inexact division rounds up', 100n, 2, 1_550_000_000n, 646n],
        ['$1 at parity', 100n, 2, 1_000_000n, 1_000_000n],
        ['zero-decimal fiat', 1550n, 0, 1_550_000_000n, 1_000_000n],
        ['zero amount', 0n, 2, 1_550_000_000n, 0n],
    ])('%s', (_, fiatMinor, decimals, fx, expected) => {
        expect(fiatToUsdcMinor(fiatMinor, decimals, fx)).toBe(expected);
    });

    it('rejects a zero rate', () => {
        expect(() => fiatToUsdcMinor(100n, 2, 0n)).toThrow(INVALID_DIVISION);
    });
});

describe('usdcToTokenBaseUnits', () => {
    it.each<[string, bigint, bigint, number, bigint]>([
        [
            'worked example: SOL at $150',
            16_129_033n,
            SOL_PRICE,
            9,
            107_526_887n,
        ],
        [
            'exact division does not round up',
            150_000_000n,
            SOL_PRICE,
            9,
            1_000_000_000n,
        ],
        [
            'inexact division rounds up',
            150_000_001n,
            SOL_PRICE,
            9,
            1_000_000_007n,
        ],
        ['6 decimals at parity', 1_234_567n, 10n ** 12n, 6, 1_234_567n],
        ['0 decimals, exact', 300_000_000n, SOL_PRICE, 0, 2n],
        [
            '0 decimals, a fraction still costs a whole unit',
            1n,
            SOL_PRICE,
            0,
            1n,
        ],
        ['zero amount', 0n, SOL_PRICE, 9, 0n],
    ])('%s', (_, usdcMinor, price, decimals, expected) => {
        expect(usdcToTokenBaseUnits(usdcMinor, price, decimals)).toBe(expected);
    });

    it('rejects a zero price', () => {
        expect(() => usdcToTokenBaseUnits(1n, 0n, 9)).toThrow(INVALID_DIVISION);
    });
});

describe('premiumBps', () => {
    it.each<[string, bigint, bigint, number]>([
        ['no premium', 1_000_000n, 1_000_000n, 0],
        ['exact 1%', 1_010_000n, 1_000_000n, 100],
        ['a sliver over rounds up to 1 bp', 1_000_001n, 1_000_000n, 1],
        ['inexact positive rounds up', 1_000_150n, 1_000_000n, 2],
        ['exact discount', 990_000n, 1_000_000n, -100],
        ['inexact discount rounds toward +∞', 999_850n, 1_000_000n, -1],
        ['a sliver under rounds to 0', 999_999n, 1_000_000n, 0],
    ])('%s', (_, cost, target, expected) => {
        expect(premiumBps(cost, target)).toBe(expected);
    });

    it.each<[bigint, bigint]>([
        [1n, 0n],
        [1n, -1n],
        [-1n, 1n],
    ])('rejects cost %p against target %p', (cost, target) => {
        expect(() => premiumBps(cost, target)).toThrow(INVALID_DIVISION);
    });
});
