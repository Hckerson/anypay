import { SafetyLevel, SafetyReasonCode } from '../common/enums/market';
import { type SafetyInfo, assessSafety } from './safety';

const clean: SafetyInfo = {
    gtScore: 80,
    mintAuthority: false,
    freezeAuthority: false,
    honeypot: false,
    top10Bps: 2_500,
};
const deepPool = { change24hBps: 120, reserveUsdMicro: 5_000_000_000_000n };
const codes = (info: SafetyInfo | null, market = deepPool) =>
    assessSafety(info, market).reasons.map((r) => r.code);

describe('assessSafety (BR-7)', () => {
    it('is SAFE when no rule fires', () => {
        expect(assessSafety(clean, deepPool)).toEqual({
            level: SafetyLevel.SAFE,
            reasons: [],
            rulesVersion: 1,
        });
    });

    it.each([
        [{ honeypot: true }, SafetyReasonCode.HONEYPOT],
        [{ mintAuthority: true }, SafetyReasonCode.MINT_AUTHORITY],
        [{ freezeAuthority: true }, SafetyReasonCode.FREEZE_AUTHORITY],
        [{ top10Bps: 5_001 }, SafetyReasonCode.TOP_HOLDERS],
        [{ gtScore: 39.9 }, SafetyReasonCode.LOW_SCORE],
    ])('%o makes it RISKY', (patch, code) => {
        const result = assessSafety({ ...clean, ...patch }, deepPool);
        expect(result.level).toBe(SafetyLevel.RISKY);
        expect(result.reasons.map((r) => r.code)).toEqual([code]);
    });

    it('treats the thresholds themselves as passing', () => {
        expect(codes({ ...clean, top10Bps: 5_000, gtScore: 40 })).toEqual([]);
        expect(
            codes(clean, {
                change24hBps: -1_000,
                reserveUsdMicro: 10_000_000_000n,
            }),
        ).toEqual([]);
    });

    it('flags thin liquidity and big moves either way as CAUTION', () => {
        const result = assessSafety(clean, {
            change24hBps: -1_420,
            reserveUsdMicro: 4_210_500_000n,
        });
        expect(result.level).toBe(SafetyLevel.CAUTION);
        expect(result.reasons).toEqual([
            { code: SafetyReasonCode.LOW_LIQUIDITY, measured: '$4,210' },
            { code: SafetyReasonCode.VOLATILE, measured: '-14.2%' },
        ]);
    });

    it('states the measured value for holder concentration', () => {
        const [reason] = assessSafety(
            { ...clean, top10Bps: 7_240 },
            deepPool,
        ).reasons;
        expect(reason).toEqual({
            code: SafetyReasonCode.TOP_HOLDERS,
            measured: '72.4%',
        });
    });

    it('never calls an unchecked token SAFE', () => {
        const result = assessSafety(null, deepPool);
        expect(result.level).toBe(SafetyLevel.UNKNOWN);
        expect(result.reasons.map((r) => r.code)).toEqual([
            SafetyReasonCode.NO_DATA,
        ]);
    });

    it('ignores unreported fields instead of guessing', () => {
        const unreported: SafetyInfo = {
            gtScore: null,
            mintAuthority: null,
            freezeAuthority: null,
            honeypot: null,
            top10Bps: null,
        };
        expect(assessSafety(unreported, null).level).toBe(SafetyLevel.SAFE);
    });
});
