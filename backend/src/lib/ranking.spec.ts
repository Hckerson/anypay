import { SafetyLevel } from '../common/enums/market';
import {
    type Rankable,
    byValueDesc,
    rankOptions,
    suggestedIndex,
} from './ranking';

const opt = (id: string, o: Partial<Rankable>): Rankable & { id: string } => ({
    id,
    covers: true,
    safety: SafetyLevel.SAFE,
    premiumBps: 0,
    valueUsdMicro: 1n,
    ...o,
});
const ids = (list: { id: string }[]) => list.map((o) => o.id);

describe('rankOptions', () => {
    it('puts tokens that cover the bill first', () => {
        const ranked = rankOptions([
            opt('small', { covers: false, valueUsdMicro: 99n }),
            opt('big', { safety: SafetyLevel.RISKY }),
        ]);
        expect(ids(ranked)).toEqual(['big', 'small']);
    });

    it('then orders by safety: SAFE, CAUTION, unchecked/UNKNOWN, RISKY', () => {
        const ranked = rankOptions([
            opt('risky', { safety: SafetyLevel.RISKY }),
            opt('unchecked', { safety: null }),
            opt('caution', { safety: SafetyLevel.CAUTION }),
            opt('safe', { safety: SafetyLevel.SAFE }),
        ]);
        expect(ids(ranked)).toEqual(['safe', 'caution', 'unchecked', 'risky']);
    });

    it('then by routed premium, not spot value (BR-13), unknown premium last', () => {
        const ranked = rankOptions([
            opt('rich-but-costly', { premiumBps: 300, valueUsdMicro: 10_000n }),
            opt('unknown', { premiumBps: null, valueUsdMicro: 50_000n }),
            opt('cheap', { premiumBps: 20, valueUsdMicro: 10n }),
        ]);
        expect(ids(ranked)).toEqual(['cheap', 'rich-but-costly', 'unknown']);
    });

    it('then by value, and never mutates its input', () => {
        const input = [
            opt('a', { valueUsdMicro: 1n }),
            opt('b', { valueUsdMicro: 2n }),
        ];
        expect(ids(rankOptions(input))).toEqual(['b', 'a']);
        expect(ids(input)).toEqual(['a', 'b']);
    });
});

describe('suggestedIndex', () => {
    it('skips RISKY and non-covering options', () => {
        const ranked = [
            opt('short', { covers: false }),
            opt('risky', { safety: SafetyLevel.RISKY }),
            opt('ok', { safety: SafetyLevel.CAUTION }),
        ];
        expect(suggestedIndex(ranked)).toBe(2);
    });

    it('is null when nothing qualifies', () => {
        expect(suggestedIndex([opt('x', { covers: false })])).toBeNull();
    });
});

describe('byValueDesc', () => {
    it('sorts largest value first', () => {
        expect(
            ids(
                byValueDesc([
                    opt('a', { valueUsdMicro: 5n }),
                    opt('b', { valueUsdMicro: 9n }),
                ]),
            ),
        ).toEqual(['b', 'a']);
    });
});
