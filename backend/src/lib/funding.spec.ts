import { SOL_FEE_HEADROOM_LAMPORTS as FEE } from '../common/enums/checkout';
import { PayErrorCode } from '../common/enums/pay';
import {
    type FundingCheck,
    type MainnetFunding,
    covers,
    devnetSolShortfall,
    devnetTokenShortfall,
    fundingShortfall,
    mainnetLamportsNeeded,
    mainnetShortfall,
    mainnetTokensNeeded,
    sponsoredShortfall,
} from './funding';

const { INSUFFICIENT_BALANCE: SHORT, AMOUNT_TOO_SMALL: TOO_SMALL } =
    PayErrorCode;
const RENT = 890_880n; // rent-exempt minimum of a 0-byte account
const ATA_RENT = 2_039_280n; // 165-byte token account

describe('devnetSolShortfall', () => {
    const sol = (lamports: bigint, amount: bigint, vendorLamports = 1n) =>
        devnetSolShortfall({
            lamports,
            amount,
            vendorLamports,
            rentExempt: RENT,
        });

    it.each<[string, bigint, bigint, bigint, ReturnType<typeof sol>]>([
        [
            'exactly amount + headroom + rent',
            1_000_000n + FEE + RENT,
            1_000_000n,
            1n,
            null,
        ],
        [
            'one lamport short',
            1_000_000n + FEE + RENT - 1n,
            1_000_000n,
            1n,
            SHORT,
        ],
        // 0.0100 SOL paying 0.0095 would end below rent exemption.
        [
            'a payer that would drop below rent exemption',
            10_000_000n,
            9_500_000n,
            1n,
            SHORT,
        ],
        ['exactly rent to an empty vendor wallet', 10n ** 9n, RENT, 0n, null],
        [
            'below rent to an empty vendor wallet',
            10n ** 9n,
            RENT - 1n,
            0n,
            TOO_SMALL,
        ],
        ['dust to a funded vendor wallet', 10n ** 9n, 1n, 1n, null],
    ])('%s', (_, lamports, amount, vendor, expected) => {
        expect(sol(lamports, amount, vendor)).toBe(expected);
    });

    it('reports a short payer before a too-small amount', () => {
        expect(sol(0n, RENT - 1n, 0n)).toBe(SHORT);
    });
});

describe('devnetTokenShortfall', () => {
    const usdc = (tokens: bigint, lamports: bigint, vendorAtaRent = 0n) =>
        devnetTokenShortfall({
            tokens,
            lamports,
            amount: 10_000_000n,
            vendorAtaRent,
            rentExempt: RENT,
        });

    it.each<[string, bigint, bigint, bigint, ReturnType<typeof usdc>]>([
        ['tokens and SOL exactly enough', 10_000_000n, FEE + RENT, 0n, null],
        ['one token short', 9_999_999n, 10n ** 9n, 0n, SHORT],
        [
            'one lamport short of fee + rent',
            10_000_000n,
            FEE + RENT - 1n,
            0n,
            SHORT,
        ],
        [
            'exactly enough for a new vendor account',
            10_000_000n,
            FEE + ATA_RENT + RENT,
            ATA_RENT,
            null,
        ],
        [
            'one lamport short with a new vendor account',
            10_000_000n,
            FEE + ATA_RENT + RENT - 1n,
            ATA_RENT,
            SHORT,
        ],
        ['USDC but no SOL at all', 10_000_000n, 0n, 0n, SHORT],
    ])('%s', (_, tokens, lamports, ataRent, expected) => {
        expect(usdc(tokens, lamports, ataRent)).toBe(expected);
    });
});

describe('mainnet needs', () => {
    const needs = {
        inBaseUnits: 1_000_000_000n,
        feeLamports: 25_000n,
        tipLamports: 100_000n,
        missingAtaRent: 2n * ATA_RENT,
        rentExempt: RENT,
    };
    const all = 25_000n + 100_000n + 2n * ATA_RENT + RENT;

    it('counts the native input only when paying in SOL', () => {
        expect(mainnetLamportsNeeded({ ...needs, nativeInput: true })).toBe(
            1_000_000_000n + all,
        );
        expect(mainnetLamportsNeeded({ ...needs, nativeInput: false })).toBe(
            all,
        );
    });

    it('needs no lamports, not even rent, when none are spent (sponsored)', () => {
        const sponsored = {
            ...needs,
            nativeInput: false,
            feeLamports: 0n,
            tipLamports: 0n,
            missingAtaRent: 0n,
        };
        expect(mainnetLamportsNeeded(sponsored)).toBe(0n);
        expect(
            mainnetShortfall({ ...sponsored, lamports: 0n, tokens: 1n << 40n }),
        ).toBeNull();
        expect(mainnetLamportsNeeded({ ...sponsored, feeLamports: 1n })).toBe(
            1n + RENT,
        );
    });

    it('needs input tokens only for an SPL input', () => {
        expect(
            mainnetTokensNeeded({ nativeInput: true, inBaseUnits: 5n }),
        ).toBe(0n);
        expect(
            mainnetTokensNeeded({ nativeInput: false, inBaseUnits: 5n }),
        ).toBe(5n);
    });

    const funding = (over: Partial<MainnetFunding>): MainnetFunding => ({
        ...needs,
        nativeInput: false,
        lamports: all,
        tokens: needs.inBaseUnits,
        ...over,
    });

    it.each<
        [string, Partial<MainnetFunding>, ReturnType<typeof mainnetShortfall>]
    >([
        ['SPL: exactly enough tokens and lamports', {}, null],
        ['SPL: one token short', { tokens: needs.inBaseUnits - 1n }, SHORT],
        ['SPL: one lamport short', { lamports: all - 1n }, SHORT],
        [
            'SOL: exactly enough lamports, no tokens',
            { nativeInput: true, tokens: 0n, lamports: 1_000_000_000n + all },
            null,
        ],
        [
            'SOL: one lamport short',
            {
                nativeInput: true,
                tokens: 0n,
                lamports: 1_000_000_000n + all - 1n,
            },
            SHORT,
        ],
    ])('%s', (_, over, expected) => {
        expect(mainnetShortfall(funding(over))).toBe(expected);
    });
});

describe('sponsoredShortfall', () => {
    // A 0-SOL buyer: no headroom, no rent, no vendor-account rent, no too-small rule.
    it.each<[string, bigint, bigint, ReturnType<typeof sponsoredShortfall>]>([
        ['exactly bill + reimbursement', 10_050_000n, 10_050_000n, null],
        ['one unit short', 10_049_999n, 10_050_000n, SHORT],
        ['dust below rent exemption', 1n, 1n, null],
        ['no tokens', 0n, 1n, SHORT],
    ])('%s', (_, tokens, amount, expected) => {
        expect(sponsoredShortfall({ tokens, amount })).toBe(expected);
    });
});

describe('covers and fundingShortfall', () => {
    const checks: [FundingCheck, boolean][] = [
        [
            {
                kind: 'devnetSol',
                lamports: 10n ** 9n,
                amount: 1_000n,
                vendorLamports: 1n,
                rentExempt: RENT,
            },
            true,
        ],
        [
            {
                kind: 'devnetSol',
                lamports: 10n ** 9n,
                amount: 1_000n,
                vendorLamports: 0n,
                rentExempt: RENT,
            },
            false,
        ],
        [
            {
                kind: 'devnetToken',
                tokens: 1n,
                lamports: FEE + RENT,
                amount: 1n,
                vendorAtaRent: 0n,
                rentExempt: RENT,
            },
            true,
        ],
        [
            {
                kind: 'devnetToken',
                tokens: 1n,
                lamports: 0n,
                amount: 1n,
                vendorAtaRent: 0n,
                rentExempt: RENT,
            },
            false,
        ],
        [
            {
                kind: 'mainnet',
                nativeInput: false,
                inBaseUnits: 1n,
                feeLamports: 1n,
                tipLamports: 0n,
                missingAtaRent: 0n,
                rentExempt: RENT,
                lamports: RENT + 1n,
                tokens: 1n,
            },
            true,
        ],
        [
            {
                kind: 'mainnet',
                nativeInput: false,
                inBaseUnits: 1n,
                feeLamports: 1n,
                tipLamports: 0n,
                missingAtaRent: 0n,
                rentExempt: RENT,
                lamports: RENT,
                tokens: 1n,
            },
            false,
        ],
        [{ kind: 'sponsored', tokens: 5n, amount: 5n }, true],
        [{ kind: 'sponsored', tokens: 4n, amount: 5n }, false],
    ];

    it.each(checks)(
        'covers(%o) is %s, and agrees with the shortfall',
        (check, expected) => {
            expect(covers(check)).toBe(expected);
            expect(fundingShortfall(check) === null).toBe(expected);
        },
    );
});
