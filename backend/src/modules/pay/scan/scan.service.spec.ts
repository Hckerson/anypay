import { Keypair } from '@solana/web3.js';
import { IntentStatus, Network } from '../../../../generated/prisma/enums';
import type { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { ExcludedReason, SafetyLevel } from '../../../common/enums/market';
import type { TokenSafetyService } from '../market/token-safety.service';
import type { WalletHolding } from '../market/market.port';
import type { HoldingsService } from './holdings.service';
import type { TokenCostService } from './token-cost.service';
import type { FundingContext } from './funding-context';
import { ScanDetailService } from './scan-detail.service';
import type { ScanFundingService } from './scan-funding.service';
import { ScanService } from './scan.service';

const OWNER = Keypair.generate().publicKey.toBase58();
const INTENT = '3f2b7c1e-0000-4000-8000-000000000001';
const PRICE_1_USD = 10n ** 12n;
const VENDOR = Keypair.generate().publicKey.toBase58();
/** A wallet with plenty of SOL for fees and rent, so only the token amount decides. */
const FUNDED: FundingContext = {
    network: Network.MAINNET,
    lamports: 10n ** 12n,
    rentExempt: 890_880n,
    tokenAccountRent: 2_039_280n,
    vendorLamports: 10n ** 9n,
    vendorHasUsdcAccount: true,
    padBps: 50,
    feeEstimate: 100_000n,
    sponsor: null,
};

/** A 0-SOL wallet the relayer would sponsor (SOL at $150). */
const SPONSORED: Partial<FundingContext> = {
    lamports: 0n,
    sponsor: {
        solPriceUsdScaled: 150n * PRICE_1_USD,
        ownerHasUsdcAccount: false,
    },
};

const holding = (
    mint: string,
    balanceUsd: bigint,
    priced = true,
): WalletHolding => ({
    mint,
    symbol: mint.toUpperCase(),
    name: mint,
    decimals: 6,
    balanceBaseUnits: balanceUsd * 1_000_000n,
    market: priced
        ? {
              priceUsdScaled: PRICE_1_USD,
              change24hBps: 0,
              reserveUsdMicro: null,
          }
        : null,
});

interface SetupOptions {
    held?: WalletHolding[];
    funding?: Partial<FundingContext>;
    network?: Network;
    status?: IntentStatus;
    safety?: (mint: string) => SafetyLevel;
    cost?: (
        mint: string,
    ) => Promise<{ inBaseUnits: bigint; premiumBps: number }>;
}

const setup = ({
    held = [],
    funding = {},
    network = Network.MAINNET,
    status = IntentStatus.OPEN,
    safety = (mint: string) =>
        mint === 'risky' ? SafetyLevel.RISKY : SafetyLevel.SAFE,
    cost = (
        mint: string,
    ): Promise<{ inBaseUnits: bigint; premiumBps: number }> =>
        mint === 'noroute'
            ? Promise.reject(new PayError(PayErrorCode.ROUTE_UNAVAILABLE))
            : Promise.resolve({
                  inBaseUnits: 1n,
                  premiumBps: mint === 'pricey' ? 400 : 50,
              }),
}: SetupOptions = {}) => {
    const repo = {
        findUnique: jest.fn().mockResolvedValue({
            network,
            status,
            destination: VENDOR,
            usdcTargetMinor: 20_000_000n,
            usdcReceivedMinor: 0n,
        }),
    } as unknown as InvoiceRepo;
    const holdings = {
        of: jest.fn().mockResolvedValue(held),
    } as unknown as HoldingsService;
    const assess = jest.fn((mint: string) =>
        Promise.resolve({
            level: safety(mint),
            reasons: [],
            rulesVersion: 1,
            info: null,
        }),
    );
    const costFn = jest.fn((input: { mint: string }) => cost(input.mint));
    const costs = {
        cost: costFn,
        isUnroutable: (e: unknown) =>
            e instanceof PayError && e.code === PayErrorCode.ROUTE_UNAVAILABLE,
    } as unknown as TokenCostService;
    const fundingReader = {
        context: jest
            .fn()
            .mockResolvedValue({ ...FUNDED, network, ...funding }),
    } as unknown as ScanFundingService;
    const service = new ScanService(
        repo,
        holdings,
        fundingReader,
        new ScanDetailService(
            { assess } as unknown as TokenSafetyService,
            costs,
        ),
    );
    return { service, assess, costFn };
};

describe('ScanService.scan', () => {
    it('ranks covering, safe, cheap tokens first and explains exclusions', async () => {
        const { service } = setup({
            held: [
                holding('pricey', 100n),
                holding('cheap', 30n),
                holding('risky', 500n),
                holding('small', 5n),
                holding('unpriced', 50n, false),
                holding('noroute', 80n),
            ],
        });
        const result = await service.scan(INTENT, { owner: OWNER });

        expect(result.options.map((o) => o.mint)).toEqual([
            'cheap',
            'pricey',
            'risky',
            'small',
        ]);
        expect(result.options[0]).toMatchObject({
            covers: true,
            premiumBps: 50,
        });
        expect(result.options[3]).toMatchObject({
            covers: false,
            premiumBps: null,
        });
        expect(result.suggestedIndex).toBe(0);
        expect(result.excluded.map((e) => [e.mint, e.reason])).toEqual([
            ['unpriced', ExcludedReason.NO_PRICE],
            ['noroute', ExcludedReason.NO_ROUTE],
        ]);
        expect(result.remainingUsdcMinor).toBe('20000000');
    });

    it('spends the detail budget on the top 8 by value, covering tokens first', async () => {
        const held = Array.from({ length: 12 }, (_, i) =>
            holding(`t${i}`, BigInt(10 + i * 10)),
        );
        const { service, assess, costFn } = setup({ held });
        const result = await service.scan(INTENT, { owner: OWNER });

        expect(assess).toHaveBeenCalledTimes(8);
        expect(costFn).toHaveBeenCalledTimes(8);
        const unchecked = result.options.filter((o) => o.safety === null);
        expect(unchecked.map((o) => o.mint).sort()).toEqual([
            't0',
            't1',
            't2',
            't3',
        ]);
    });

    it('refuses invoices that are not payable', async () => {
        const { service } = setup({ status: IntentStatus.PAID });
        await expect(
            service.scan(INTENT, { owner: OWNER }),
        ).rejects.toMatchObject({
            code: PayErrorCode.INVOICE_NOT_PAYABLE,
        });
    });

    it('rejects an owner that is not a public key', async () => {
        const { service } = setup();
        await expect(
            service.scan(INTENT, { owner: 'nope' }),
        ).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
    });

    it('shows tokens it could spend, but for SOL, as excluded: NEEDS_SOL_FOR_FEES', async () => {
        const { service } = setup({
            held: [
                holding('cheap', 30n),
                holding('pricey', 100n),
                holding('small', 5n),
            ],
            funding: { lamports: 0n },
        });
        const result = await service.scan(INTENT, { owner: OWNER });
        expect(result.options.map((o) => [o.mint, o.covers])).toEqual([
            ['small', false],
        ]);
        expect(result.suggestedIndex).toBeNull();
        expect(result.excluded.map((e) => [e.mint, e.reason]).sort()).toEqual([
            ['cheap', ExcludedReason.NEEDS_SOL_FOR_FEES],
            ['pricey', ExcludedReason.NEEDS_SOL_FOR_FEES],
        ]);
    });

    it("makes a 0-SOL wallet's tokens payable, fee covered, when the relayer would sponsor", async () => {
        // Reimbursement at $150/SOL for a swap ceiling + the buyer's USDC account ≈ $0.37.
        const { service } = setup({
            held: [
                holding('cheap', 30n),
                holding('pricey', 100n),
                // Covers the padded bill ($20.10), not bill + reimbursement padded (≈ $20.47).
                { ...holding('tight', 20n), balanceBaseUnits: 20_200_000n },
            ],
            funding: SPONSORED,
            cost: () =>
                Promise.resolve({ inBaseUnits: 20_000_000n, premiumBps: 0 }),
        });
        const result = await service.scan(INTENT, { owner: OWNER });
        expect(
            result.options.map((o) => [o.mint, o.covers, o.feeCovered]).sort(),
        ).toEqual([
            ['cheap', true, true],
            ['pricey', true, true],
        ]);
        expect(result.suggestedIndex).not.toBeNull();
        // Enough for the bill, not for the reimbursement too: still needs SOL.
        expect(result.excluded.map((e) => [e.mint, e.reason])).toEqual([
            ['tight', ExcludedReason.NEEDS_SOL_FOR_FEES],
        ]);
    });

    it('excludes a token only on a true NO_ROUTE: a routing outage keeps it, at spot', async () => {
        const { service } = setup({
            held: [holding('cheap', 30n)],
            cost: () =>
                Promise.reject(new PayError(PayErrorCode.ROUTING_UNAVAILABLE)),
        });
        const result = await service.scan(INTENT, { owner: OWNER });
        expect(result.excluded).toEqual([]);
        expect(result.options[0]).toMatchObject({
            mint: 'cheap',
            covers: true,
            premiumBps: null,
        });
    });

    it('route-checks fee-covered tokens: no route is NO_ROUTE, not "fee covered"', async () => {
        const { service } = setup({
            held: [holding('noroute', 30n)],
            funding: SPONSORED,
        });
        const result = await service.scan(INTENT, { owner: OWNER });
        expect(result.options).toEqual([]);
        expect(result.excluded.map((e) => [e.mint, e.reason])).toEqual([
            ['noroute', ExcludedReason.NO_ROUTE],
        ]);
    });

    it('judges "fee covered" on the routed input, not spot', async () => {
        // $21.30 covers the routed bill (20.9 × 1.005 ≈ 21.00) and, at spot, bill + reimbursement
        // (≈ $20.47); routed, bill + reimbursement needs ≈ 21.38, so it still needs SOL.
        const { service } = setup({
            held: [{ ...holding('thin', 21n), balanceBaseUnits: 21_300_000n }],
            funding: SPONSORED,
            cost: () =>
                Promise.resolve({ inBaseUnits: 20_900_000n, premiumBps: 450 }),
        });
        const result = await service.scan(INTENT, { owner: OWNER });
        expect(result.options).toEqual([]);
        expect(result.excluded.map((e) => [e.mint, e.reason])).toEqual([
            ['thin', ExcludedReason.NEEDS_SOL_FOR_FEES],
        ]);
    });

    it('keeps a token short of the bill as an option, not a needs-SOL exclusion', async () => {
        const { service } = setup({
            held: [holding('small', 5n)],
            funding: { lamports: 0n },
        });
        const result = await service.scan(INTENT, { owner: OWNER });
        expect(result.excluded).toEqual([]);
        expect(result.options[0]).toMatchObject({
            mint: 'small',
            covers: false,
        });
    });

    it('re-judges covers on the routed input, padded, not on spot value', async () => {
        // $21 of a $1 token covers $20 at spot, but the route needs 20.9 tokens, padded 0.5% → 21.0045.
        const { service } = setup({
            held: [holding('thin', 21n)],
            cost: () =>
                Promise.resolve({ inBaseUnits: 20_900_000n, premiumBps: 450 }),
        });
        const result = await service.scan(INTENT, { owner: OWNER });
        expect(result.options[0]).toMatchObject({
            mint: 'thin',
            covers: false,
        });
    });

    it('keeps a token covering when the padded routed input still fits', async () => {
        const { service } = setup({
            held: [holding('roomy', 21n)],
            cost: () =>
                Promise.resolve({ inBaseUnits: 20_000_000n, premiumBps: 0 }),
        });
        const result = await service.scan(INTENT, { owner: OWNER });
        expect(result.options[0]).toMatchObject({
            mint: 'roomy',
            covers: true,
        });
    });
});
