import { MIX_MAX_LEGS } from '../common/enums/checkout';
import { SafetyLevel } from '../common/enums/market';
import { USDC_MINT } from '../common/enums/solana';
import {
    type MixHolding,
    type MixInput,
    legInput,
    maxOut,
    pickMix,
} from './mix';

const USD = 1_000_000n; // one dollar in USDC minor units / 6-decimal base units
const PRICE_1_USD = 10n ** 12n;
const PAD = 50;

/** A 6-decimal token at $1, so its balance in base units is its value in USDC minor units. */
const token = (
    mint: string,
    dollars: bigint,
    safety: SafetyLevel | null = SafetyLevel.SAFE,
): MixHolding => ({
    mint,
    decimals: 6,
    balanceBaseUnits: dollars * USD,
    priceUsdScaled: PRICE_1_USD,
    valueUsdMicro: dollars * USD,
    safety,
});

const mix = (
    holdings: MixHolding[],
    target: bigint,
    over: Partial<MixInput> = {},
) =>
    pickMix({
        holdings,
        targetUsdcMinor: target,
        maxLegs: MIX_MAX_LEGS,
        legOverheadUsdcMinor: 0n,
        padBps: PAD,
        ...over,
    });
const mints = (plan: ReturnType<typeof pickMix>) =>
    plan.legs.map((l) => l.mint).sort();
const total = (plan: ReturnType<typeof pickMix>) =>
    plan.legs.reduce((t, l) => t + l.outUsdcMinor, 0n);

describe('maxOut and legInput', () => {
    it('keeps the padded input of the largest payout within the balance, to the unit', () => {
        const h = token('a', 10n);
        const out = maxOut(h, PAD);
        expect(legInput(h, out, PAD)).toBeLessThanOrEqual(h.balanceBaseUnits);
        expect(legInput(h, out + 1n, PAD)).toBeGreaterThan(h.balanceBaseUnits);
    });

    it('does not pad a direct USDC leg', () => {
        const usdc = token(USDC_MINT.MAINNET, 10n);
        expect(maxOut(usdc, PAD)).toBe(10n * USD);
        expect(legInput(usdc, 7n, PAD)).toBe(7n);
    });
});

describe('pickMix', () => {
    it('one holding enough: a single leg, the smallest that covers (dust first)', () => {
        const plan = mix(
            [token('big', 100n), token('small', 12n), token('dust', 3n)],
            10n * USD,
        );
        expect(mints(plan)).toEqual(['small']);
        expect(plan).toMatchObject({ shortUsdcMinor: 0n });
        expect(total(plan)).toBe(10n * USD);
    });

    it('three needed: three legs summing exactly to the bill, largest share first', () => {
        const plan = mix(
            [token('a', 5n), token('b', 4n), token('c', 3n)],
            10n * USD,
        );
        expect(mints(plan)).toEqual(['a', 'b', 'c']);
        expect(plan.shortUsdcMinor).toBe(0n);
        expect(total(plan)).toBe(10n * USD);
        expect(plan.legs[0].mint).toBe('a');
        expect(plan.legs.at(-1)!.outUsdcMinor).toBeLessThan(
            maxOut(token('c', 3n), PAD),
        );
    });

    it('short: the largest maxLegs holdings in full, and what they leave unpaid', () => {
        const held = [
            token('a', 2n),
            token('b', 2n),
            token('c', 2n),
            token('d', 1n),
        ];
        const plan = mix(held, 10n * USD);
        expect(mints(plan)).toEqual(['a', 'b', 'c']);
        expect(plan.shortUsdcMinor).toBe(
            10n * USD - 3n * maxOut(token('a', 2n), PAD),
        );
        expect(plan.shortUsdcMinor + total(plan)).toBe(10n * USD);
    });

    it('never uses a RISKY or an excluded mint', () => {
        const held = [
            token('risky', 50n, SafetyLevel.RISKY),
            token('noroute', 50n),
            token('ok', 11n),
        ];
        const plan = mix(held, 10n * USD, { exclude: new Set(['noroute']) });
        expect(mints(plan)).toEqual(['ok']);
        expect(mix([token('risky', 50n, SafetyLevel.RISKY)], USD)).toEqual({
            legs: [],
            shortUsdcMinor: USD,
        });
    });

    it('prefers the safest set of the same size, in SAFETY_RANK order (SAFE, CAUTION, UNKNOWN)', () => {
        const held = [
            token('unknown', 20n, SafetyLevel.UNKNOWN),
            token('caution', 20n, SafetyLevel.CAUTION),
            token('safe', 20n),
        ];
        expect(mints(mix(held, 10n * USD))).toEqual(['safe']);
        expect(mints(mix(held.slice(0, 2), 10n * USD))).toEqual(['caution']);
    });

    it('never plans a holding whose safety was not assessed (null), even the only one that covers', () => {
        const held = [token('unassessed', 50n, null), token('small', 3n)];
        const plan = mix(held, 10n * USD);
        expect(mints(plan)).toEqual(['small']);
        expect(plan.shortUsdcMinor).toBeGreaterThan(0n);
        expect(mix([token('unassessed', 50n, null)], USD)).toEqual({
            legs: [],
            shortUsdcMinor: USD,
        });
    });

    it('prefers fewer legs over safer ones', () => {
        const held = [
            token('unknown', 20n, SafetyLevel.UNKNOWN),
            token('s1', 6n),
            token('s2', 6n),
        ];
        expect(mints(mix(held, 10n * USD))).toEqual(['unknown']);
    });

    it('adds the overhead to every leg: Σ out = bill + legs × overhead', () => {
        const overhead = 400_000n;
        const plan = mix([token('a', 6n), token('b', 6n)], 10n * USD, {
            legOverheadUsdcMinor: overhead,
        });
        expect(plan.legs).toHaveLength(2);
        expect(plan.shortUsdcMinor).toBe(0n);
        expect(total(plan)).toBe(10n * USD + 2n * overhead);
        for (const leg of plan.legs) {
            expect(leg.inBaseUnitsEstimate).toBeLessThanOrEqual(6n * USD);
        }
    });

    describe('first-leg overhead (shared rent on legs[0])', () => {
        const first = 2n * USD;
        const other = 300_000n;
        const split = (held: MixHolding[], target: bigint) =>
            mix(held, target, {
                firstLegOverheadUsdcMinor: first,
                legOverheadUsdcMinor: other,
            });

        it.each<[string, MixHolding[], bigint, number]>([
            ['1 leg', [token('a', 20n)], 10n * USD, 1],
            ['2 legs', [token('a', 8n), token('b', 6n)], 10n * USD, 2],
            [
                '3 legs',
                [token('a', 6n), token('b', 5n), token('c', 5n)],
                12n * USD,
                3,
            ],
        ])(
            '%s: Σ out = bill + first + (legs − 1) × other',
            (_, held, target, n) => {
                const plan = split(held, target);
                expect(plan.shortUsdcMinor).toBe(0n);
                expect(plan.legs).toHaveLength(n);
                expect(total(plan)).toBe(
                    target + first + BigInt(n - 1) * other,
                );
                const lead = held.find((h) => h.mint === plan.legs[0].mint)!;
                expect(plan.legs[0].inBaseUnitsEstimate).toBeLessThanOrEqual(
                    lead.balanceBaseUnits,
                );
                expect(plan.legs[0].outUsdcMinor).toBeGreaterThan(first);
            },
        );

        it('never puts a dust holding that covers "other" but not "first" at index 0', () => {
            // dust: ≈ $0.99 out, enough for other ($0.30), not for first ($2); big alone can't pay $10.
            const plan = split(
                [token('dust', 1n), token('big', 12n)],
                10n * USD,
            );
            expect(plan.legs[0].mint).toBe('big');
            expect(split([token('dust', 2n)], USD)).toEqual({
                legs: [],
                shortUsdcMinor: USD,
            });
        });

        it('defaults the first-leg overhead to the per-leg one', () => {
            const held = [token('a', 6n), token('b', 6n)];
            expect(
                mix(held, 10n * USD, { legOverheadUsdcMinor: other }),
            ).toEqual(
                mix(held, 10n * USD, {
                    legOverheadUsdcMinor: other,
                    firstLegOverheadUsdcMinor: other,
                }),
            );
        });
    });

    it('drops a holding the overhead alone would eat', () => {
        const plan = mix([token('tiny', 1n), token('ok', 11n)], 10n * USD, {
            legOverheadUsdcMinor: USD,
        });
        expect(mints(plan)).toEqual(['ok']);
    });

    it('respects maxLegs and pays nothing for a zero bill', () => {
        const held = [token('a', 4n), token('b', 4n), token('c', 4n)];
        expect(mix(held, 10n * USD, { maxLegs: 2 }).legs).toHaveLength(2);
        expect(
            mix(held, 10n * USD, { maxLegs: 2 }).shortUsdcMinor,
        ).toBeGreaterThan(0n);
        expect(mix(held, 0n)).toEqual({ legs: [], shortUsdcMinor: 0n });
    });

    it("sizes each leg's input estimate like the builder (padded spot)", () => {
        const plan = mix([token('a', 20n)], 10n * USD);
        expect(plan.legs[0].inBaseUnitsEstimate).toBe(
            legInput(token('a', 20n), 10n * USD, PAD),
        );
    });
});
