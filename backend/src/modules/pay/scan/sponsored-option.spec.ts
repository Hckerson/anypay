import { NATIVE_MINT } from '@solana/spl-token';
import { USDC_MINT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import type { FundingContext, ScanSponsor } from './funding-context';
import { coversSponsored, scanReimbursement } from './sponsored-option';
import type { PricedHolding } from './token-option';

const ATA = 2_039_280n;
const PRICE_1_USD = 10n ** 12n;
const BILL = 10_000_000n; // $10
const SPONSOR: ScanSponsor = {
    solPriceUsdScaled: 150n * PRICE_1_USD,
    ownerHasUsdcAccount: true,
};
// A 0-SOL wallet: lamports never matter when sponsored.
const ctx = (over: Partial<FundingContext> = {}): FundingContext => ({
    network: Network.MAINNET,
    lamports: 0n,
    rentExempt: 890_880n,
    tokenAccountRent: ATA,
    vendorLamports: 0n,
    vendorHasUsdcAccount: true,
    padBps: 50,
    feeEstimate: 100_000n,
    sponsor: SPONSOR,
    ...over,
});
const held = (mint: string, balance: bigint): PricedHolding => ({
    mint,
    symbol: null,
    name: null,
    decimals: 6,
    balanceBaseUnits: balance,
    market: {
        priceUsdScaled: PRICE_1_USD,
        change24hBps: null,
        reserveUsdMicro: null,
    },
});
const USDC = USDC_MINT.MAINNET;
const TOKEN = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';

describe('scanReimbursement', () => {
    it('repays more for a swap (compute ceiling) than for a direct transfer', () => {
        const direct = scanReimbursement(ctx(), SPONSOR, true);
        const swap = scanReimbursement(ctx(), SPONSOR, false);
        expect(direct).toBeGreaterThan(0n);
        expect(swap).toBeGreaterThan(direct);
    });

    it('adds rent for a missing vendor account, and for a missing buyer USDC account on a swap only', () => {
        const noVendor = ctx({ vendorHasUsdcAccount: false });
        const noOwner = { ...SPONSOR, ownerHasUsdcAccount: false };
        expect(scanReimbursement(noVendor, SPONSOR, true)).toBeGreaterThan(
            scanReimbursement(ctx(), SPONSOR, true),
        );
        expect(scanReimbursement(ctx(), noOwner, true)).toBe(
            scanReimbursement(ctx(), SPONSOR, true),
        );
        expect(scanReimbursement(ctx(), noOwner, false)).toBeGreaterThan(
            scanReimbursement(ctx(), SPONSOR, false),
        );
    });
});

describe('coversSponsored', () => {
    const owed = BILL + scanReimbursement(ctx(), SPONSOR, true);

    it.each<[string, bigint, boolean]>([
        ['USDC exactly bill + reimbursement', owed, true],
        ['USDC one unit short', owed - 1n, false],
        ['USDC exactly the bill, nothing for the relayer', BILL, false],
    ])('%s', (_, balance, expected) => {
        expect(coversSponsored(ctx(), SPONSOR, held(USDC, balance), BILL)).toBe(
            expected,
        );
    });

    it('pads a swap input like the quote: bill + reimbursement alone is not enough', () => {
        const swapOwed = BILL + scanReimbursement(ctx(), SPONSOR, false);
        const padded = (swapOwed * 10_050n + 9_999n) / 10_000n;
        const judge = (balance: bigint) =>
            coversSponsored(ctx(), SPONSOR, held(TOKEN, balance), BILL);
        expect(judge(padded)).toBe(true);
        expect(judge(padded - 1n)).toBe(false);
        expect(judge(swapOwed)).toBe(false);
    });

    it('scales a routed input for the bill up to bill + reimbursement, then pads', () => {
        const routed = 10_400_000n; // a 4% premium on the $10 bill
        const swapOwed = BILL + scanReimbursement(ctx(), SPONSOR, false);
        const scaled = (routed * swapOwed + BILL - 1n) / BILL;
        const padded = (scaled * 10_050n + 9_999n) / 10_000n;
        const judge = (balance: bigint) =>
            coversSponsored(ctx(), SPONSOR, held(TOKEN, balance), BILL, routed);
        expect(judge(padded)).toBe(true);
        expect(judge(padded - 1n)).toBe(false);
    });

    it('never covers native SOL: a SOL payer pays its own fee', () => {
        expect(
            coversSponsored(
                ctx(),
                SPONSOR,
                held(NATIVE_MINT.toBase58(), 10n ** 15n),
                BILL,
            ),
        ).toBe(false);
    });
});
