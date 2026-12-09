import { NATIVE_MINT } from '@solana/spl-token';
import { USDC_MINT } from '../../../common/enums/solana';
import { SOL_FEE_HEADROOM_LAMPORTS as HEADROOM } from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';
import {
    type FundingContext,
    FundingVerdict,
    coversWith,
    fundingVerdict,
    fundingCheckFor,
    spotInBaseUnits,
} from './funding-context';
import type { PricedHolding } from './token-option';

const RENT = 890_880n;
const ATA = 2_039_280n;
const FEE = 100_000n;

const ctx = (over: Partial<FundingContext> = {}): FundingContext => ({
    network: Network.MAINNET,
    lamports: 0n,
    rentExempt: RENT,
    tokenAccountRent: ATA,
    vendorLamports: 1n,
    vendorHasUsdcAccount: true,
    padBps: 50,
    feeEstimate: FEE,
    sponsor: null,
    ...over,
});

const held = (
    mint: string,
    balance: bigint,
    decimals = 6,
    price = 10n ** 12n,
): PricedHolding => ({
    mint,
    symbol: null,
    name: null,
    decimals,
    balanceBaseUnits: balance,
    market: {
        priceUsdScaled: price,
        change24hBps: null,
        reserveUsdMicro: null,
    },
});

const SOL = NATIVE_MINT.toBase58();
const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';

describe('spotInBaseUnits', () => {
    it('is the bill itself for USDC on either network, and price-converted (rounded up) otherwise', () => {
        expect(spotInBaseUnits(held(USDC_MINT.DEVNET, 0n), 7n)).toBe(7n);
        expect(spotInBaseUnits(held(USDC_MINT.MAINNET, 0n), 7n)).toBe(7n);
        // $10 at $150/SOL = 66_666_666.67 lamports → 66_666_667
        expect(
            spotInBaseUnits(held(SOL, 0n, 9, 150n * 10n ** 12n), 10_000_000n),
        ).toBe(66_666_667n);
    });
});

describe('fundingCheckFor, devnet', () => {
    const devnet = (over: Partial<FundingContext>) =>
        ctx({ network: Network.DEVNET, ...over });

    it('SOL: amount + headroom + payer rent, to the lamport', () => {
        const sol = held(SOL, 0n, 9);
        expect(
            coversWith(
                devnet({ lamports: 1_000_000n + HEADROOM + RENT }),
                sol,
                1_000_000n,
            ),
        ).toBe(true);
        expect(
            coversWith(
                devnet({ lamports: 1_000_000n + HEADROOM + RENT - 1n }),
                sol,
                1_000_000n,
            ),
        ).toBe(false);
    });

    it('SOL: too small for an empty vendor wallet does not cover', () => {
        expect(
            coversWith(
                devnet({ lamports: 10n ** 9n, vendorLamports: 0n }),
                held(SOL, 0n, 9),
                RENT - 1n,
            ),
        ).toBe(false);
    });

    it('USDC: needs SOL for the fee, payer rent and a new vendor account', () => {
        const usdc = held(USDC_MINT.DEVNET, 10_000_000n);
        expect(coversWith(devnet({ lamports: 0n }), usdc, 10_000_000n)).toBe(
            false,
        );
        expect(
            coversWith(
                devnet({ lamports: HEADROOM + RENT }),
                usdc,
                10_000_000n,
            ),
        ).toBe(true);
        const newVendor = devnet({ vendorHasUsdcAccount: false });
        expect(
            coversWith(
                { ...newVendor, lamports: HEADROOM + RENT + ATA - 1n },
                usdc,
                10_000_000n,
            ),
        ).toBe(false);
        expect(
            coversWith(
                { ...newVendor, lamports: HEADROOM + RENT + ATA },
                usdc,
                10_000_000n,
            ),
        ).toBe(true);
    });
});

describe('fundingCheckFor, mainnet', () => {
    it('pads a swap input by padBps, rounded up', () => {
        const check = fundingCheckFor(ctx(), held(BONK, 0n), 1_000_001n);
        expect(check).toMatchObject({
            kind: 'mainnet',
            inBaseUnits: 1_005_002n,
            tokens: 0n,
        });
    });

    it('does not pad a direct USDC transfer', () => {
        expect(
            fundingCheckFor(ctx(), held(USDC_MINT.MAINNET, 5n), 1_000_000n),
        ).toMatchObject({ inBaseUnits: 1_000_000n });
    });

    it('SOL input: funds the wSOL account up front, plus any new vendor account', () => {
        expect(
            fundingCheckFor(
                ctx({ vendorHasUsdcAccount: false }),
                held(SOL, 0n, 9),
                1n,
            ),
        ).toMatchObject({
            nativeInput: true,
            missingAtaRent: 2n * ATA,
            tokens: 0n,
        });
    });

    it('SPL input: covers only with fee + payer rent in lamports', () => {
        const bonk = held(BONK, 10n ** 9n);
        expect(coversWith(ctx({ lamports: FEE + RENT }), bonk, 1_000n)).toBe(
            true,
        );
        expect(
            coversWith(ctx({ lamports: FEE + RENT - 1n }), bonk, 1_000n),
        ).toBe(false);
    });
});

describe('fundingVerdict', () => {
    const { COVERS, NEEDS_SOL, SHORT } = FundingVerdict;
    const devnet = (lamports: bigint) =>
        ctx({ network: Network.DEVNET, lamports });

    it.each<[string, FundingContext, PricedHolding, bigint, FundingVerdict]>([
        [
            'mainnet SPL, funded',
            ctx({ lamports: 10n ** 9n }),
            held(BONK, 10n ** 9n),
            1_000n,
            COVERS,
        ],
        [
            'mainnet SPL, enough tokens but no SOL',
            ctx({ lamports: 0n }),
            held(BONK, 10n ** 9n),
            1_000n,
            NEEDS_SOL,
        ],
        [
            'mainnet SPL, too few tokens and no SOL',
            ctx({ lamports: 0n }),
            held(BONK, 1n),
            1_000n,
            SHORT,
        ],
        [
            'mainnet SOL short is a token shortfall',
            ctx({ lamports: 1n }),
            held(SOL, 0n, 9),
            1_000n,
            SHORT,
        ],
        [
            'devnet USDC, no SOL',
            devnet(0n),
            held(USDC_MINT.DEVNET, 10_000_000n),
            10_000_000n,
            NEEDS_SOL,
        ],
        [
            'devnet USDC, short of USDC',
            devnet(10n ** 9n),
            held(USDC_MINT.DEVNET, 1n),
            10_000_000n,
            SHORT,
        ],
        [
            'devnet SOL short is a token shortfall',
            devnet(1n),
            held(SOL, 0n, 9),
            1_000n,
            SHORT,
        ],
    ])('%s', (_, context, holding, amount, verdict) => {
        expect(fundingVerdict(context, holding, amount)).toBe(verdict);
    });
});
