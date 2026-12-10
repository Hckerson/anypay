import { ConfigService } from '@nestjs/config';
import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair } from '@solana/web3.js';
import { MIX_MAX_LEGS } from '../../../common/enums/checkout';
import { PAY_ERROR_MESSAGES, PayErrorCode } from '../../../common/enums/pay';
import { PLAN_REPICK_LIMIT } from '../../../common/enums/plan';
import {
    SAFETY_REASON_TEXT,
    SafetyLevel,
    SafetyReasonCode,
} from '../../../common/enums/market';
import { swapPadBps } from '../settlement/swap-ladder';
import { PayError } from '../../../common/errors/pay.error';
import { type MixPlan, pickMix } from '../../../lib/mix';
import type { MarketDataService } from '../market/market.port';
import type { TokenSafetyService } from '../market/token-safety.service';
import type { RelayerService } from '../settlement/relayer.service';
import {
    type LegRequest,
    type LegResult,
    PlanLegRunner,
} from './plan-leg.runner';
import { PlanService } from './plan.service';

jest.mock('../../../lib/mix', () => ({ pickMix: jest.fn() }));
const pick = pickMix as jest.MockedFunction<typeof pickMix>;

const [A, B, C] = ['MintA', 'MintB', 'MintC'];
const owner = Keypair.generate().publicKey;
const relayer = Keypair.generate().publicKey;

const plan = (...legs: [string, bigint][]): MixPlan => ({
    legs: legs.map(([mint, out]) => ({
        mint,
        outUsdcMinor: out,
        inBaseUnitsEstimate: 1n,
    })),
    shortUsdcMinor: 0n,
});

const holding = (mint: string) => ({
    mint,
    symbol: mint.toUpperCase(),
    name: null,
    decimals: 6,
    balanceBaseUnits: 10_000_000n,
    market: {
        priceUsdScaled: 10n ** 12n,
        change24hBps: null,
        reserveUsdMicro: null,
    },
});

const setup = (
    fail: Record<string, PayErrorCode> = {},
    risky: Record<string, { code: SafetyReasonCode; measured: string }[]> = {},
) => {
    const run = jest.fn((leg: LegRequest): Promise<LegResult> =>
        Promise.resolve({
            mint: leg.mint,
            outUsdcMinor: leg.outUsdcMinor,
            inBaseUnits: fail[leg.mint] ? null : 7n,
            reimbursementUsdcMinor: null,
            failure: fail[leg.mint] ?? null,
        }),
    );
    const market = {
        walletBalances: jest.fn().mockResolvedValue([A, B, C].map(holding)),
        tokenPrices: jest
            .fn()
            .mockResolvedValue({ [NATIVE_MINT.toBase58()]: 150n * 10n ** 12n }),
    };
    const relayerSvc = {
        assertCanSponsor: jest.fn().mockResolvedValue(undefined),
        publicKey: jest.fn().mockReturnValue(relayer),
    };
    const service = new PlanService(
        new ConfigService({ SLIPPAGE_BPS: 100 }),
        market as unknown as MarketDataService,
        {
            assess: jest.fn((mint: string) =>
                Promise.resolve(
                    risky[mint]
                        ? { level: SafetyLevel.RISKY, reasons: risky[mint] }
                        : { level: SafetyLevel.SAFE, reasons: [] },
                ),
            ),
        } as unknown as TokenSafetyService,
        relayerSvc as unknown as RelayerService,
        // The real memo over a mocked run: reuse across picks is part of what's tested.
        Object.assign(Object.create(PlanLegRunner.prototype) as PlanLegRunner, {
            run,
        }),
    );
    return { service, run, relayerSvc };
};

const request = {
    owner,
    targetUsdcMinor: 2_000_000n,
    vendor: null,
    sponsored: false,
};

/** Like the real picker: never offers an excluded mint. Each entry is one candidate plan. */
const picksInOrder = (...plans: MixPlan[]) =>
    pick.mockImplementation(({ exclude }) => {
        const usable = plans.find((p) =>
            p.legs.every((l) => !exclude?.has(l.mint)),
        );
        return usable ?? { legs: [], shortUsdcMinor: 2_000_000n };
    });

describe('PlanService', () => {
    beforeEach(() => pick.mockReset());

    it('builds every picked leg and reports a covered, payable plan', async () => {
        pick.mockReturnValue(plan([A, 1_200_000n], [B, 800_000n]));
        const { service, run } = setup();

        const res = await service.plan(request);

        expect(res.payable).toBe(true);
        expect(
            res.legs.map((l) => [l.symbol, l.decimals, l.ok, l.outUsdcMinor]),
        ).toEqual([
            ['MINTA', 6, true, '1200000'],
            ['MINTB', 6, true, '800000'],
        ]);
        expect(run).toHaveBeenCalledTimes(2);
        expect(pick).toHaveBeenCalledWith(
            expect.objectContaining({
                targetUsdcMinor: 2_000_000n,
                maxLegs: MIX_MAX_LEGS,
                legOverheadUsdcMinor: 0n,
                padBps: swapPadBps(100),
            }),
        );
    });

    it('drops a leg with no route, re-picks, and reuses legs already built', async () => {
        picksInOrder(
            plan([A, 1_200_000n], [B, 800_000n]),
            plan([A, 1_200_000n], [C, 800_000n]),
        );
        const { service, run } = setup({ [B]: PayErrorCode.ROUTE_UNAVAILABLE });

        const res = await service.plan(request);

        expect(res.payable).toBe(true);
        expect(res.dropped).toEqual([
            {
                mint: B,
                symbol: 'MINTB',
                failure: PayErrorCode.ROUTE_UNAVAILABLE,
                failureText: PAY_ERROR_MESSAGES[PayErrorCode.ROUTE_UNAVAILABLE],
            },
        ]);
        expect(res.legs.map((l) => l.mint)).toEqual([A, C]);
        expect(run).toHaveBeenCalledTimes(3); // A once, B, C
        expect(pick).toHaveBeenCalledWith(
            expect.objectContaining({ exclude: new Set([B]) }),
        );
    });

    it('stops after PLAN_REPICK_LIMIT re-picks and reports the failing leg', async () => {
        const mints = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'];
        picksInOrder(...mints.map((m) => plan([m, 2_000_000n])));
        const failAll = Object.fromEntries(
            mints.map((m) => [m, PayErrorCode.SIMULATION_FAILED]),
        );
        const { service, run } = setup(failAll);

        const res = await service.plan(request);

        expect(run).toHaveBeenCalledTimes(PLAN_REPICK_LIMIT + 1);
        expect(res.payable).toBe(false);
        expect(res.dropped).toHaveLength(PLAN_REPICK_LIMIT);
        expect(res.legs[0]).toMatchObject({
            ok: false,
            failure: PayErrorCode.SIMULATION_FAILED,
        });
    });

    it('does not re-pick on an outage (rate limit), it reports it', async () => {
        pick.mockReturnValue(plan([A, 2_000_000n]));
        const { service, run } = setup({ [A]: PayErrorCode.RATE_LIMITED });

        const res = await service.plan(request);

        expect(res.dropped).toEqual([]);
        expect(run).toHaveBeenCalledTimes(1);
        expect(res.legs[0].failure).toBe(PayErrorCode.RATE_LIMITED);
    });

    it('is not payable when the holdings cannot cover the bill', async () => {
        pick.mockReturnValue({
            ...plan([A, 500_000n]),
            shortUsdcMinor: 1_500_000n,
        });
        const res = await setup().service.plan(request);
        expect(res.payable).toBe(false);
        expect(res.shortUsdcMinor).toBe('1500000');
    });

    it('sponsored: gates on the relayer, charges each leg its overhead, builds the bill share', async () => {
        pick.mockImplementation(({ firstLegOverheadUsdcMinor }) =>
            plan([A, 2_000_000n + (firstLegOverheadUsdcMinor ?? 0n)]),
        );
        const { service, run, relayerSvc } = setup();

        const res = await service.plan({ ...request, sponsored: true });

        const overhead = pick.mock.calls[0][0].legOverheadUsdcMinor;
        expect(overhead).toBeGreaterThan(0n);
        expect(relayerSvc.assertCanSponsor).toHaveBeenCalled();
        expect(run.mock.calls[0][0]).toMatchObject({
            outUsdcMinor: 2_000_000n,
            sponsor: { relayer },
        });
        // The leg reports its bill share, as the batch quote takes it; the builder adds the repayment.
        expect(res.legs[0].outUsdcMinor).toBe('2000000');
        expect(res.sponsored).toBe(true);
    });

    it('sponsored 3 legs: leg 0 carries the shared rent, legs 1..n fees only, each built as its share', async () => {
        pick.mockImplementation(
            ({ legOverheadUsdcMinor: other, firstLegOverheadUsdcMinor }) =>
                plan(
                    [A, 1_000_000n + (firstLegOverheadUsdcMinor ?? other)],
                    [B, 600_000n + other],
                    [C, 400_000n + other],
                ),
        );
        const { service, run } = setup();

        await service.plan({ ...request, sponsored: true });

        const { legOverheadUsdcMinor: other, firstLegOverheadUsdcMinor } =
            pick.mock.calls[0][0];
        expect(firstLegOverheadUsdcMinor).toBeGreaterThan(other);
        expect(
            run.mock.calls.map(([l]) => [
                l.mint,
                l.outUsdcMinor,
                l.sponsor?.sharedRentCovered,
            ]),
        ).toEqual([
            [A, 1_000_000n, undefined],
            [B, 600_000n, true],
            [C, 400_000n, true],
        ]);
    });

    it('lists a RISKY holding as skipped (never tried), and an unused SAFE one nowhere', async () => {
        // 84et: BSH is RISKY, the picker plans A alone, B (SAFE) is left unused.
        pick.mockImplementation(({ holdings }) => {
            expect(holdings.find((h) => h.mint === C)?.safety).toBe(
                SafetyLevel.RISKY,
            );
            return plan([A, 2_000_000n]);
        });
        const { service } = setup(
            {},
            {
                [C]: [
                    { code: SafetyReasonCode.TOP_HOLDERS, measured: '100.0%' },
                ],
            },
        );

        const res = await service.plan(request);

        expect(res.skipped).toEqual([
            {
                mint: C,
                symbol: 'MINTC',
                level: SafetyLevel.RISKY,
                reasons: [
                    {
                        code: SafetyReasonCode.TOP_HOLDERS,
                        text: SAFETY_REASON_TEXT[SafetyReasonCode.TOP_HOLDERS],
                        measured: '100.0%',
                    },
                ],
            },
        ]);
        expect(res.dropped).toEqual([]);
        expect(res.skipped.map((s) => s.mint)).not.toContain(B);
    });

    it('refuses sponsorship when the relayer cannot sponsor', async () => {
        pick.mockReturnValue(plan([A, 2_000_000n]));
        const { service, relayerSvc } = setup();
        relayerSvc.assertCanSponsor.mockRejectedValue(
            new PayError(PayErrorCode.SPONSOR_UNAVAILABLE),
        );
        await expect(
            service.plan({ ...request, sponsored: true }),
        ).rejects.toThrow(new PayError(PayErrorCode.SPONSOR_UNAVAILABLE));
    });
});
