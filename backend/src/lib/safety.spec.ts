import {
    SAFETY_RULES_VERSION,
    SafetyLevel,
    SafetyReasonCode,
} from '../common/enums/market';
import { type SafetyInfo, assessSafety } from './safety';

const clean: SafetyInfo = {
    gtScore: 80,
    mintAuthority: false,
    freezeAuthority: false,
    honeypot: false,
    top10Bps: 2_500,
};
const deepPool = { change24hBps: 120, reserveUsdMicro: 5_000_000_000_000n };
const midPool = { change24hBps: 120, reserveUsdMicro: 100_000_000_000n };
const codes = (info: SafetyInfo | null, market = deepPool) =>
    assessSafety(info, market).reasons.map((r) => r.code);

describe('assessSafety (BR-7)', () => {
    it('is SAFE when no rule fires', () => {
        expect(assessSafety(clean, deepPool)).toEqual({
            level: SafetyLevel.SAFE,
            reasons: [],
            rulesVersion: SAFETY_RULES_VERSION,
        });
    });

    it.each([
        [{ honeypot: true }, SafetyReasonCode.HONEYPOT],
        [{ mintAuthority: true }, SafetyReasonCode.MINT_AUTHORITY],
        [{ freezeAuthority: true }, SafetyReasonCode.FREEZE_AUTHORITY],
        [{ top10Bps: 5_001 }, SafetyReasonCode.TOP_HOLDERS],
        [{ gtScore: 39.9 }, SafetyReasonCode.LOW_SCORE],
    ])('%o makes it RISKY', (patch, code) => {
        const result = assessSafety({ ...clean, ...patch }, midPool);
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

    it('keeps top-10 concentration as CAUTION for an established token', () => {
        const jup = assessSafety(
            { ...clean, top10Bps: 6_470, gtScore: 90 },
            { change24hBps: 120, reserveUsdMicro: 3_158_588_000_000n },
        );
        expect(jup.level).toBe(SafetyLevel.CAUTION);
        expect(jup.reasons).toEqual([
            { code: SafetyReasonCode.TOP_HOLDERS, measured: '64.7%' },
        ]);
    });

    it('treats the established thresholds themselves as passing', () => {
        const atBars = assessSafety(
            { ...clean, top10Bps: 5_350, gtScore: 60 },
            { change24hBps: 120, reserveUsdMicro: 500_000_000_000n },
        );
        expect(atBars.level).toBe(SafetyLevel.CAUTION);
    });

    it.each([
        ['a thin pool', { gtScore: 90 }, 499_999_999_999n],
        ['a middling score', { gtScore: 59 }, 5_000_000_000_000n],
        ['an unreported score', { gtScore: null }, 5_000_000_000_000n],
        ['an unreported pool', { gtScore: 90 }, null],
    ])('keeps concentration RISKY with %s', (_case, patch, reserve) => {
        const result = assessSafety(
            { ...clean, top10Bps: 5_820, ...patch },
            { change24hBps: 120, reserveUsdMicro: reserve },
        );
        expect(result.level).toBe(SafetyLevel.RISKY);
    });

    it('never excuses mint authority, even for an established token', () => {
        const result = assessSafety(
            { ...clean, top10Bps: 6_000, mintAuthority: true },
            deepPool,
        );
        expect(result.level).toBe(SafetyLevel.RISKY);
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
