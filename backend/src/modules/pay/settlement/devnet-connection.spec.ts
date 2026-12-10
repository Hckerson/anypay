import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { RPC_TIMEOUT_MS, RPC_URL_ENV } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import { DevnetConnection } from './devnet-connection';

/** A real web3.js Connection, built from connectionConfig, with only global fetch stubbed. */
const devnet = () =>
    new DevnetConnection(
        new ConfigService({
            [RPC_URL_ENV[Network.DEVNET]]: 'https://rpc.test',
        }),
    );

const rejection = (promise: Promise<unknown>) =>
    promise.then(
        () => {
            throw new Error('expected a rejection');
        },
        (error: unknown) => error as PayError,
    );

describe('DevnetConnection.run (end to end through web3.js)', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        // AbortSignal.timeout runs on Node's internal timers; route it through the faked setTimeout.
        // The reason is a TimeoutError built in this realm: web3.js forwards a fetch failure only
        // when `err instanceof Error`, and Node's own DOMException fails that check inside jest's
        // sandbox (it passes in production, where both share one realm).
        jest.spyOn(AbortSignal, 'timeout').mockImplementation((ms: number) => {
            const controller = new AbortController();
            setTimeout(
                () =>
                    controller.abort(
                        Object.assign(new Error('timed out'), {
                            name: 'TimeoutError',
                        }),
                    ),
                ms,
            );
            return controller.signal;
        });
        jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    });

    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it('turns a hung RPC into RPC_UNAVAILABLE at RPC_TIMEOUT_MS', async () => {
        // A node that never answers: the request settles only when its signal aborts.
        jest.spyOn(global, 'fetch').mockImplementation(
            (_: unknown, init?: RequestInit) =>
                new Promise<Response>((_resolve, reject) => {
                    init?.signal?.addEventListener('abort', () =>
                        reject(init.signal?.reason as Error),
                    );
                }),
        );
        let settled = false;
        const call = rejection(devnet().run((c) => c.getSlot())).finally(() => {
            settled = true;
        });

        await jest.advanceTimersByTimeAsync(RPC_TIMEOUT_MS - 1);
        expect(settled).toBe(false);

        await jest.advanceTimersByTimeAsync(1);
        const error = await call;
        expect(error).toBeInstanceOf(PayError);
        expect(error.code).toBe(PayErrorCode.RPC_UNAVAILABLE);
        expect(error.cause).toBeUndefined();
    });

    it('maps an HTTP 429 from the node to RATE_LIMITED', async () => {
        jest.spyOn(global, 'fetch').mockResolvedValue(
            new Response('rate limited', {
                status: 429,
                statusText: 'Too Many Requests',
            }),
        );

        const error = await rejection(devnet().run((c) => c.getSlot()));

        expect(error.code).toBe(PayErrorCode.RATE_LIMITED);
    });
});
