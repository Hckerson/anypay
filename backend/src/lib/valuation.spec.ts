import {
    percentToBps,
    priceToScaled,
    usdToMicro,
    valueUsdMicro,
} from './valuation';

describe('valuation', () => {
    it('scales USD decimals to micro-units, rounding down', () => {
        expect(usdToMicro('76309888.5752643')).toBe(76_309_888_575_264n);
        expect(usdToMicro(null)).toBeNull();
    });

    it('scales a price to 1e12 without float error', () => {
        expect(priceToScaled('0.00002345')).toBe(23_450_000n);
        expect(priceToScaled('1e-7')).toBe(100_000n);
    });

    it('converts signed percentages to basis points', () => {
        expect(percentToBps('-1.8867250098940773')).toBe(-188);
        expect(percentToBps('32.9547')).toBe(3_295);
        expect(percentToBps('-0.001')).toBe(0);
        expect(percentToBps(null)).toBeNull();
    });

    it('values a balance in USD micro-units, rounding down', () => {
        // 1.5 SOL at $142.123456789 = $213.185185...
        expect(valueUsdMicro(1_500_000_000n, 142_123_456_789_000n, 9)).toBe(
            213_185_185n,
        );
        // 1,000,000 BONK (5 decimals) at $0.00002345
        expect(valueUsdMicro(100_000_000_000n, 23_450_000n, 5)).toBe(
            23_450_000n,
        );
    });
});
