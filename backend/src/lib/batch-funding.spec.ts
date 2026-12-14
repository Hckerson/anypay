import { PayErrorCode } from '../common/enums/pay';
import {
    type BatchFunding,
    type BatchLeg,
    batchLamportsNeeded,
    batchShortfall,
    legRents,
} from './batch-funding';
import { mainnetShortfall } from './funding';

const RENT = 890_880n;
const ATA_RENT = 2_039_280n;
const FEE = 25_000n;
const VENDOR_USDC = 'vendor-usdc-ata';

/** An SPL leg that creates the vendor's USDC account (shared by every leg) and its own account. */
const leg = (mint: string, tokensNeeded = 1_000n): BatchLeg => ({
    mint,
    tokensNeeded,
    lamportsSpent: FEE,
    newAccounts: [
        { address: VENDOR_USDC, rent: ATA_RENT },
        { address: `${mint}-ata`, rent: ATA_RENT },
    ],
});
const THREE = [leg('a'), leg('b'), leg('c')];
// 3 fees + the vendor account once + 3 own accounts + the payer's rent.
const EXACT = 3n * FEE + ATA_RENT + 3n * ATA_RENT + RENT;
const funding = (over: Partial<BatchFunding> = {}): BatchFunding => ({
    lamports: EXACT,
    rentExempt: RENT,
    tokens: { a: 1_000n, b: 1_000n, c: 1_000n },
    legs: THREE,
    ...over,
});

describe('batchShortfall', () => {
    it("counts each leg's fee, a shared account once, and the payer's rent", () => {
        expect(batchLamportsNeeded(funding())).toBe(EXACT);
    });

    it.each<[string, Partial<BatchFunding>, ReturnType<typeof batchShortfall>]>(
        [
            ['3 legs, exactly enough lamports', {}, null],
            [
                '3 legs, 1 lamport short',
                { lamports: EXACT - 1n },
                PayErrorCode.INSUFFICIENT_BALANCE,
            ],
            [
                "one leg's token 1 unit short",
                { tokens: { a: 1_000n, b: 999n, c: 1_000n } },
                PayErrorCode.INSUFFICIENT_BALANCE,
            ],
            [
                "a leg's mint missing from the wallet",
                { tokens: { a: 1_000n, b: 1_000n } },
                PayErrorCode.INSUFFICIENT_BALANCE,
            ],
        ],
    )('%s', (_, over, expected) => {
        expect(batchShortfall(funding(over))).toBe(expected);
    });

    it('refuses legs that each fit the wallet but not together', () => {
        const oneLeg = FEE + 2n * ATA_RENT + RENT;
        const b = funding({ lamports: oneLeg });
        expect(batchShortfall({ ...b, legs: [THREE[0]] })).toBeNull();
        expect(batchShortfall(b)).toBe(PayErrorCode.INSUFFICIENT_BALANCE);
    });

    it("counts a native SOL leg's input in lamports, not tokens", () => {
        const sol: BatchLeg = {
            mint: 'sol',
            tokensNeeded: 0n,
            lamportsSpent: 10n ** 9n + FEE,
            newAccounts: [],
        };
        const b = funding({
            legs: [...THREE, sol],
            lamports: EXACT + 10n ** 9n + FEE,
        });
        expect(batchShortfall(b)).toBeNull();
        expect(batchShortfall({ ...b, lamports: b.lamports - 1n })).toBe(
            PayErrorCode.INSUFFICIENT_BALANCE,
        );
    });

    it('needs no lamports for sponsored legs (nothing spent, nothing created)', () => {
        const sponsored = THREE.map((l) => ({
            ...l,
            lamportsSpent: 0n,
            newAccounts: [],
        }));
        expect(
            batchShortfall(funding({ legs: sponsored, lamports: 0n })),
        ).toBeNull();
    });

    it('agrees with mainnetShortfall for a single leg', () => {
        const single = {
            inBaseUnits: 1_000n,
            feeLamports: FEE,
            tipLamports: 0n,
            missingAtaRent: 2n * ATA_RENT,
            rentExempt: RENT,
        };
        for (const lamports of [
            FEE + 2n * ATA_RENT + RENT,
            FEE + 2n * ATA_RENT + RENT - 1n,
        ]) {
            expect(
                batchShortfall(funding({ lamports, legs: [THREE[0]] })),
            ).toBe(
                mainnetShortfall({
                    ...single,
                    nativeInput: false,
                    lamports,
                    tokens: 1_000n,
                }),
            );
        }
    });
});

describe('legRents', () => {
    it('counts a shared account once, on the first leg that creates it', () => {
        expect(legRents(THREE)).toEqual([2n * ATA_RENT, ATA_RENT, ATA_RENT]);
    });

    it('sums to the rent the batch pays', () => {
        const total = legRents(THREE).reduce((t, r) => t + r, 0n);
        expect(total).toBe(EXACT - 3n * FEE - RENT);
    });

    it('is 0 for a leg that creates nothing', () => {
        expect(legRents([{ newAccounts: [] }, THREE[0]])).toEqual([
            0n,
            2n * ATA_RENT,
        ]);
    });
});
