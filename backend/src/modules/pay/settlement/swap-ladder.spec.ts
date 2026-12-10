import { Logger } from '@nestjs/common';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { SWAP_MAX_ACCOUNTS_LADDER } from '../../../common/enums/solana';
import type { RoutingService } from '../routing/routing.service';
import type { ExactInBuild } from '../routing/routing.types';
import { SwapLadder } from './swap-ladder';

const DEST = 'DestinationTokenAccount1111111111111111111';
const ROUTE = {
    router: 'iris',
    swapType: 'aggregator',
    priceImpactPct: '0',
    hops: [],
};

const build = (inAmount: bigint, minOut = 2_000_000n): ExactInBuild => ({
    inAmount,
    outAmount: minOut,
    minOutAmount: minOut,
    instructions: {
        computeBudget: [],
        setup: [],
        swap: {
            programId: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
            accounts: [{ pubkey: DEST, isSigner: false, isWritable: true }],
            data: '',
        },
        cleanup: null,
        other: [],
        tip: null,
    },
    addressLookupTableAddresses: [],
});

const setup = () => {
    const routing = {
        quoteExactOut: jest
            .fn()
            .mockResolvedValue({ inAmount: 1_000n, route: ROUTE }),
        buildExactIn: jest.fn((p: { inAmount: bigint }) =>
            Promise.resolve(build(p.inAmount)),
        ),
    };
    return {
        routing,
        ladder: new SwapLadder(routing as unknown as RoutingService),
    };
};

const SWAP = {
    inputMint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
    outUsdcMinor: 2_000_000n,
    taker: 'Taker',
    destinationTokenAccount: DEST,
    slippageBps: 100,
    payer: 'Relayer',
};

const maxAccountsAsked = (routing: ReturnType<typeof setup>['routing']) =>
    (routing.buildExactIn.mock.calls as [{ maxAccounts?: number }][]).map(
        ([p]) => p.maxAccounts,
    );

describe('SwapLadder.fit', () => {
    beforeEach(() => jest.spyOn(Logger.prototype, 'warn').mockImplementation());
    afterEach(() => jest.restoreAllMocks());

    it("returns the first rung that fits, starting from Jupiter's own route", async () => {
        const { routing, ladder } = setup();
        const assemble = jest
            .fn()
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce('fits');

        const { result, route } = await ladder.fit(SWAP, assemble);

        expect(result).toBe('fits');
        expect(route).toBe(ROUTE);
        expect(routing.quoteExactOut).toHaveBeenCalledTimes(1);
        expect(maxAccountsAsked(routing)).toEqual([undefined, 40]);
        expect(routing.buildExactIn).toHaveBeenCalledWith(
            expect.objectContaining({
                payer: 'Relayer',
                destinationTokenAccount: DEST,
            }),
        );
    });

    it('walks every rung, then refuses as ROUTE_UNAVAILABLE', async () => {
        const { routing, ladder } = setup();

        await expect(
            ladder.fit(SWAP, () => Promise.resolve(null)),
        ).rejects.toMatchObject({
            code: PayErrorCode.ROUTE_UNAVAILABLE,
        });
        expect(maxAccountsAsked(routing)).toEqual([
            ...SWAP_MAX_ACCOUNTS_LADDER,
        ]);
    });

    it('stops at once when Jupiter rate-limits, never hammering the next rung', async () => {
        const { routing, ladder } = setup();
        routing.buildExactIn.mockRejectedValueOnce(
            new PayError(PayErrorCode.RATE_LIMITED),
        );

        await expect(
            ladder.fit(SWAP, () => Promise.resolve(null)),
        ).rejects.toMatchObject({
            code: PayErrorCode.RATE_LIMITED,
        });
        expect(routing.buildExactIn).toHaveBeenCalledTimes(1);
    });

    it('pads again when the guaranteed output is short, within one rung', async () => {
        const { routing, ladder } = setup();
        routing.buildExactIn.mockImplementationOnce((p: { inAmount: bigint }) =>
            Promise.resolve(build(p.inAmount, 1n)),
        );

        await ladder.fit(SWAP, () => Promise.resolve('fits'));

        expect(maxAccountsAsked(routing)).toEqual([undefined, undefined]);
    });

    it('refuses a build that writes elsewhere than the destination', async () => {
        const { routing, ladder } = setup();
        routing.buildExactIn.mockImplementationOnce((p: { inAmount: bigint }) =>
            Promise.resolve({
                ...build(p.inAmount),
                instructions: {
                    ...build(p.inAmount).instructions,
                    swap: { ...build(0n).instructions.swap, accounts: [] },
                },
            }),
        );

        await expect(
            ladder.fit(SWAP, () => Promise.resolve('fits')),
        ).rejects.toMatchObject({
            code: PayErrorCode.ROUTE_UNAVAILABLE,
        });
    });
});
