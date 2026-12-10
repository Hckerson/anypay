import { Test } from '@nestjs/testing';
import { HttpStatus, Logger } from '@nestjs/common';
import { Prisma } from '../../../../generated/prisma/client';
import { Network, PaymentStatus } from '../../../../generated/prisma/enums';
import { CacheService } from '../../../common/cache/cache.service';
import { PayError } from '../../../common/errors/pay.error';
import { RepoError } from '../../../common/errors/repo.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { RECORD_NOT_FOUND } from '../../../common/enums/prisma';
import {
    VERIFY_LOCK_PREFIX,
    VERIFY_RPC_TIMEOUT_MS,
} from '../../../common/enums/verification';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { DevnetConnection } from '../settlement/devnet-connection';
import { ConfigService } from '@nestjs/config';
import type { CounterStore } from '../../../common/cache/counter-store';
import { MainnetConnection } from '../settlement/mainnet-connection';
import { RelayerCap } from '../settlement/relayer-cap';
import { IntentSettlerService } from './intent-settler.service';
import {
    type Outcome,
    PaymentInspectorService,
} from './payment-inspector.service';
import { VerifierService } from './verifier.service';

const TOKEN = 'lock-token';

const pending = (
    id: string,
    network: Network = Network.DEVNET,
    messageHash: string | null = null,
) => ({
    id,
    intentId: 'int_1',
    signature: `sig_${id}`,
    submittedAt: new Date(),
    quote: {
        mint: 'm',
        reference: 'r',
        inBaseUnits: 1000n,
        outUsdcMinor: 1000n,
        owner: 'owner',
        messageHash,
    },
    intent: { network, destination: 'd' },
});

const FAILED_ON_CHAIN: Outcome = {
    status: PaymentStatus.FAILED,
    signature: 'sig_a',
};

const CONFIRMED: Outcome = {
    status: PaymentStatus.CONFIRMED,
    signature: 'sig_a',
    usdcDeltaMinor: 1000n,
};

const notFound = () =>
    new RepoError(
        'Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        new Prisma.PrismaClientKnownRequestError('Prisma', {
            code: RECORD_NOT_FOUND,
            clientVersion: 'test',
        }),
    );

const setup = async ({
    payments = [pending('a')],
    inspect = jest.fn().mockResolvedValue(CONFIRMED),
    update = jest.fn().mockResolvedValue({}),
    lock = TOKEN,
    relayerCap = { recordFailure: jest.fn().mockResolvedValue(undefined) },
}: {
    payments?: ReturnType<typeof pending>[];
    inspect?: jest.Mock;
    update?: jest.Mock;
    lock?: string | null;
    relayerCap?: Pick<RelayerCap, 'recordFailure'>;
} = {}) => {
    const settle = jest.fn().mockResolvedValue(undefined);
    const releaseLock = jest.fn().mockResolvedValue(undefined);
    // Mirrors each connection's run: anything that is not a PayError becomes RPC_UNAVAILABLE.
    const connectionRun = () =>
        jest.fn(async (op: (c: object) => Promise<unknown>) => {
            try {
                return await op({});
            } catch (error) {
                if (error instanceof PayError) throw error;
                throw new PayError(PayErrorCode.RPC_UNAVAILABLE);
            }
        });
    const run = connectionRun();
    const mainnetRun = connectionRun();
    const moduleRef = await Test.createTestingModule({
        providers: [
            VerifierService,
            {
                provide: PaymentRepo,
                useValue: {
                    findMany: jest.fn().mockResolvedValue(payments),
                    update,
                },
            },
            { provide: PaymentInspectorService, useValue: { inspect } },
            { provide: IntentSettlerService, useValue: { settle } },
            {
                provide: CacheService,
                useValue: {
                    acquireLock: jest.fn().mockResolvedValue(lock),
                    releaseLock,
                },
            },
            { provide: DevnetConnection, useValue: { run } },
            { provide: MainnetConnection, useValue: { run: mainnetRun } },
            { provide: RelayerCap, useValue: relayerCap },
        ],
    }).compile();
    return {
        verifier: moduleRef.get(VerifierService),
        inspect,
        update,
        settle,
        releaseLock,
        run,
        mainnetRun,
        relayerCap,
    };
};

describe('VerifierService', () => {
    beforeEach(() =>
        jest.spyOn(Logger.prototype, 'error').mockImplementation(),
    );
    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it('writes the outcome only over PENDING, then settles a counted payment', async () => {
        const { verifier, update, settle } = await setup();

        await verifier.verifyIntent('int_1');

        expect(update).toHaveBeenCalledWith({
            where: { id: 'a', status: PaymentStatus.PENDING },
            data: CONFIRMED,
        });
        expect(settle).toHaveBeenCalledWith('int_1', {
            id: 'a',
            signature: 'sig_a',
        });
    });

    it('does nothing more when another run already verified the payment (P2025)', async () => {
        const { verifier, settle } = await setup({
            update: jest.fn().mockRejectedValue(notFound()),
        });

        await verifier.verifyPending();

        expect(settle).not.toHaveBeenCalled();
    });

    it('records UNMATCHED and FAILED without settling', async () => {
        for (const status of [PaymentStatus.UNMATCHED, PaymentStatus.FAILED]) {
            const { verifier, update, settle } = await setup({
                inspect: jest
                    .fn()
                    .mockResolvedValue({ status, signature: 'sig_a' }),
            });

            await verifier.verifyPending();

            expect(update).toHaveBeenCalledTimes(1);
            expect(settle).not.toHaveBeenCalled();
        }
    });

    it('writes nothing while the payment is still inconclusive', async () => {
        const { verifier, update } = await setup({
            inspect: jest.fn().mockResolvedValue(null),
        });

        await verifier.verifyPending();

        expect(update).not.toHaveBeenCalled();
    });

    it('leaves the payment PENDING when the RPC is down', async () => {
        const { verifier, update } = await setup({
            inspect: jest.fn().mockRejectedValue(new Error('fetch failed')),
        });

        await verifier.verifyPending();

        expect(update).not.toHaveBeenCalled();
    });

    it('gives up on a hung RPC before the lock expires, and releases the lock', async () => {
        jest.useFakeTimers();
        const { verifier, update, releaseLock } = await setup({
            inspect: jest.fn(() => new Promise(() => undefined)),
        });

        const sweep = verifier.verifyPending();
        await jest.advanceTimersByTimeAsync(VERIFY_RPC_TIMEOUT_MS);
        await sweep;

        expect(update).not.toHaveBeenCalled();
        expect(releaseLock).toHaveBeenCalledWith(
            `${VERIFY_LOCK_PREFIX}a`,
            TOKEN,
        );
    });

    it('skips a payment another verifier holds the lock for', async () => {
        const { verifier, inspect, releaseLock } = await setup({ lock: null });

        await verifier.verifyPending();

        expect(inspect).not.toHaveBeenCalled();
        expect(releaseLock).not.toHaveBeenCalled();
    });

    it('releases the lock with the token it acquired', async () => {
        const { verifier, releaseLock } = await setup();

        await verifier.verifyPending();

        expect(releaseLock).toHaveBeenCalledWith(
            `${VERIFY_LOCK_PREFIX}a`,
            TOKEN,
        );
    });

    it('keeps sweeping when one payment fails unexpectedly', async () => {
        const update = jest
            .fn()
            .mockRejectedValueOnce(
                new RepoError('Failed', HttpStatus.INTERNAL_SERVER_ERROR),
            )
            .mockResolvedValueOnce({});
        const { verifier, settle } = await setup({
            payments: [pending('a'), pending('b')],
            update,
        });

        await verifier.verifyPending();

        expect(update).toHaveBeenCalledTimes(2);
        expect(settle).toHaveBeenCalledTimes(1);
    });

    it('verifies a MAINNET payment on the mainnet connection only', async () => {
        const { verifier, inspect, run, mainnetRun, update } = await setup({
            payments: [pending('a', Network.MAINNET)],
        });

        await verifier.verifyPending();

        expect(mainnetRun).toHaveBeenCalledTimes(1);
        expect(run).not.toHaveBeenCalled();
        expect(inspect).toHaveBeenCalledTimes(1);
        expect(update).toHaveBeenCalledTimes(1);
    });

    it('verifies a DEVNET payment on the devnet connection only', async () => {
        const { verifier, run, mainnetRun } = await setup({
            payments: [pending('a', Network.DEVNET)],
        });

        await verifier.verifyPending();

        expect(run).toHaveBeenCalledTimes(1);
        expect(mainnetRun).not.toHaveBeenCalled();
    });

    it('leaves a MAINNET payment PENDING when the mainnet RPC is down', async () => {
        const { verifier, update, settle, releaseLock } = await setup({
            payments: [pending('a', Network.MAINNET)],
            inspect: jest.fn().mockRejectedValue(new Error('fetch failed')),
        });

        await verifier.verifyPending();

        expect(update).not.toHaveBeenCalled();
        expect(settle).not.toHaveBeenCalled();
        expect(releaseLock).toHaveBeenCalledTimes(1);
    });

    describe('sponsored failures', () => {
        it('counts a sponsored payment that failed on chain, once', async () => {
            const { verifier, relayerCap } = await setup({
                payments: [pending('a', Network.MAINNET, 'hash')],
                inspect: jest.fn().mockResolvedValue(FAILED_ON_CHAIN),
            });

            await verifier.verifyPending();

            expect(relayerCap.recordFailure).toHaveBeenCalledTimes(1);
            expect(relayerCap.recordFailure).toHaveBeenCalledWith(
                Network.MAINNET,
                'owner',
            );
        });

        it.each([
            ['unsponsored', pending('a', Network.MAINNET), FAILED_ON_CHAIN],
            [
                'never landed (expired, no signature)',
                pending('a', Network.MAINNET, 'hash'),
                { status: PaymentStatus.FAILED },
            ],
            [
                'already verified',
                pending('a', Network.MAINNET, 'hash'),
                FAILED_ON_CHAIN,
            ],
        ])(
            'does not count a failure that is %s',
            async (label, payment, outcome) => {
                const { verifier, relayerCap } = await setup({
                    payments: [payment],
                    inspect: jest.fn().mockResolvedValue(outcome),
                    update:
                        label === 'already verified'
                            ? jest.fn().mockRejectedValue(notFound())
                            : jest.fn().mockResolvedValue({}),
                });

                await verifier.verifyPending();

                expect(relayerCap.recordFailure).not.toHaveBeenCalled();
            },
        );

        it('a failure-count store error never blocks verifying or settling', async () => {
            jest.spyOn(Logger.prototype, 'warn').mockImplementation();
            const errors = jest
                .spyOn(Logger.prototype, 'error')
                .mockImplementation();
            const down = {
                read: jest.fn().mockRejectedValue(new Error('ECONNREFUSED')),
                increment: jest
                    .fn()
                    .mockRejectedValue(new Error('ECONNREFUSED')),
            } as unknown as CounterStore;
            const { verifier, update, settle } = await setup({
                payments: [
                    pending('a', Network.MAINNET, 'hash'),
                    pending('b', Network.MAINNET),
                ],
                inspect: jest
                    .fn()
                    .mockResolvedValueOnce(FAILED_ON_CHAIN)
                    .mockResolvedValueOnce(CONFIRMED),
                relayerCap: new RelayerCap(down, new ConfigService({})),
            });

            await verifier.verifyPending();

            expect(update).toHaveBeenCalledTimes(2);
            expect(settle).toHaveBeenCalledTimes(1);
            expect(errors).not.toHaveBeenCalled();
        });
    });
});
