import { ConfigService } from '@nestjs/config';
import { Keypair } from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { PayError } from '../../../common/errors/pay.error';
import type { MainnetConnection } from '../settlement/mainnet-connection';
import type {
    MainnetPayment,
    MainnetSwapBuilder,
} from '../settlement/mainnet-swap.builder';
import type { SponsoredSwapBuilder } from '../settlement/sponsored-swap.builder';
import { PlanLegRunner } from './plan-leg.runner';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const owner = Keypair.generate().publicKey;
const vendor = Keypair.generate().publicKey;
const relayer = Keypair.generate().publicKey;

const payment = {
    transaction: {},
    inBaseUnits: 5_000n,
    reimbursementUsdcMinor: null,
} as unknown as MainnetPayment;

const setup = (simErr: unknown = null, logs: string[] = []) => {
    const rpc = {
        simulateTransaction: jest
            .fn()
            .mockResolvedValue({ value: { err: simErr, logs } }),
    };
    const builder = {
        buildMainnetPayment: jest.fn().mockResolvedValue(payment),
    };
    const sponsored = {
        buildMainnetSwap: jest
            .fn()
            .mockResolvedValue({ ...payment, reimbursementUsdcMinor: 1_200n }),
    };
    const runner = new PlanLegRunner(
        new ConfigService({ SLIPPAGE_BPS: 100 }),
        {
            run: jest.fn((op: (c: typeof rpc) => unknown) => op(rpc)),
        } as unknown as MainnetConnection,
        builder as unknown as MainnetSwapBuilder,
        sponsored as unknown as SponsoredSwapBuilder,
    );
    return { runner, rpc, builder, sponsored };
};

const leg = {
    owner,
    vendor,
    mint: BONK,
    outUsdcMinor: 1_000_000n,
    sponsor: null,
};

describe('PlanLegRunner', () => {
    it('builds the buyer-pays leg for the vendor and simulates it on mainnet', async () => {
        const { runner, rpc, builder } = setup();

        expect(await runner.run(leg)).toEqual({
            mint: BONK,
            outUsdcMinor: 1_000_000n,
            inBaseUnits: 5_000n,
            reimbursementUsdcMinor: null,
            failure: null,
        });
        expect(builder.buildMainnetPayment).toHaveBeenCalledWith(
            expect.objectContaining({
                owner: owner.toBase58(),
                destinationWallet: vendor.toBase58(),
                inputMint: BONK,
                outUsdcMinor: 1_000_000n,
                slippageBps: 100,
            }),
        );
        expect(rpc.simulateTransaction).toHaveBeenCalledWith(
            payment.transaction,
            {
                sigVerify: false,
                replaceRecentBlockhash: true,
                commitment: 'confirmed',
            },
        );
    });

    it('builds a sponsored leg through the sponsored builder', async () => {
        const { runner, sponsored } = setup();
        const sponsor = { relayer, solPriceUsdScaled: 150n * 10n ** 12n };

        const result = await runner.run({ ...leg, vendor: null, sponsor });

        expect(result.reimbursementUsdcMinor).toBe(1_200n);
        expect(sponsored.buildMainnetSwap).toHaveBeenCalledWith(
            expect.objectContaining({ ...sponsor, inputMint: BONK }),
        );
    });

    it('reports a route failure without simulating', async () => {
        const { runner, rpc, builder } = setup();
        builder.buildMainnetPayment.mockRejectedValue(
            new PayError(PayErrorCode.ROUTE_UNAVAILABLE),
        );

        const result = await runner.run(leg);

        expect(result.failure).toBe(PayErrorCode.ROUTE_UNAVAILABLE);
        expect(result.inBaseUnits).toBeNull();
        expect(rpc.simulateTransaction).not.toHaveBeenCalled();
    });

    it.each([
        [
            { InstructionError: [2, { Custom: 6001 }] },
            [],
            PayErrorCode.SIMULATION_FAILED,
        ],
        [
            { InstructionError: [2, { Custom: 1 }] },
            ['Program log: Error: insufficient funds'],
            PayErrorCode.INSUFFICIENT_BALANCE,
        ],
    ])('maps a failed simulation %j to its reason', async (err, logs, code) => {
        const { runner } = setup(err, logs);
        const result = await runner.run(leg);
        expect(result.failure).toBe(code);
        expect(result.inBaseUnits).toBe(5_000n);
    });

    it('lets a non-PayError escape (a bug, not a leg failure)', async () => {
        const { runner, builder } = setup();
        builder.buildMainnetPayment.mockRejectedValue(new TypeError('bug'));
        await expect(runner.run(leg)).rejects.toThrow('bug');
    });

    it('memo builds and reports the bill share (out − overhead), and reuses a built leg', async () => {
        const { runner, builder } = setup();
        const runLeg = runner.memo({
            owner,
            vendor,
            sponsor: null,
            overheads: { first: 500n, other: 300n },
        });

        const first = await runLeg(BONK, 1_000_500n, true);
        await runLeg(BONK, 1_000_500n, true);
        const later = await runLeg(BONK, 2_000_300n, false);

        expect(first.outUsdcMinor).toBe(1_000_000n);
        expect(later.outUsdcMinor).toBe(2_000_000n);
        expect(builder.buildMainnetPayment).toHaveBeenCalledTimes(2);
    });

    it('memo builds leg 0 as the rent payer and later legs with the shared rent covered', async () => {
        const { runner, sponsored } = setup();
        const sponsor = { relayer, solPriceUsdScaled: 150n * 10n ** 12n };
        const runLeg = runner.memo({
            owner,
            vendor,
            sponsor,
            overheads: { first: 900n, other: 300n },
        });

        await runLeg(BONK, 1_000_900n, true);
        await runLeg(BONK, 1_000_300n, false);

        const calls = sponsored.buildMainnetSwap.mock.calls as [
            { outUsdcMinor: bigint; sharedRentCovered?: boolean },
        ][];
        expect(
            calls.map(([c]) => [c.outUsdcMinor, c.sharedRentCovered]),
        ).toEqual([
            [1_000_000n, undefined],
            [1_000_000n, true],
        ]);
    });
});
