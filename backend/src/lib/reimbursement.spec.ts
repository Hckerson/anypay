import { reimbursementUsdcMinor } from './reimbursement';

const SOL_AT_200 = 200n * 10n ** 12n;

describe('reimbursementUsdcMinor', () => {
    it("prices the relayer's lamports at the SOL rate, with no margin", () => {
        // 1,518,950 lamports at $200 = $0.30379 (Phase 0's devnet Z1 cost, exactly).
        expect(reimbursementUsdcMinor(1_518_950n, SOL_AT_200, 0)).toBe(
            303_790n,
        );
    });

    it('adds the margin in basis points', () => {
        expect(reimbursementUsdcMinor(1_518_950n, SOL_AT_200, 1_000)).toBe(
            334_169n,
        );
    });

    it('rounds up, so the relayer never loses a unit', () => {
        expect(reimbursementUsdcMinor(1n, SOL_AT_200, 0)).toBe(1n);
        expect(reimbursementUsdcMinor(0n, SOL_AT_200, 1_000)).toBe(0n);
    });
});
