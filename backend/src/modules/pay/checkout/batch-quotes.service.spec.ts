import { NATIVE_MINT } from '@solana/spl-token';
import { Keypair, PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { USDC_MINT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import type { BatchFundingService } from './batch-funding.service';
import { BatchQuotesService } from './batch-quotes.service';
import type { DevnetQuotesService } from './devnet-quotes.service';
import type { MainnetQuotesService } from './mainnet-quotes.service';
import type { QuotesService } from './quotes.service';

const INTENT_ID = 'a0e5d0c8-0000-4000-8000-000000000001';
const owner = Keypair.generate().publicKey;
const DESTINATION = Keypair.generate().publicKey.toBase58();
const USDC = USDC_MINT[Network.MAINNET];
const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const SOL = NATIVE_MINT.toBase58();
const SPONSOR = {
    relayer: Keypair.generate().publicKey,
    solPriceUsdScaled: 150n * 10n ** 12n,
};
/** The joint check's rent per leg: leg 0 pays the shared vendor USDC account. */
const RENTS = [2_039_280n, 0n];

/** A prepared leg: `needs` stands in for the built payment; `book` answers its quote. */
const prepared = (mint: PublicKey, out: bigint) => ({
    mint,
    needs: { inBaseUnits: out, feeLamports: 5_000n },
    book: jest.fn<
        Promise<{ quoteId: string }>,
        [intentId: string, rentLamports?: bigint | null]
    >((intentId) =>
        Promise.resolve({ quoteId: `${intentId}:${mint.toBase58()}` }),
    ),
});
type Prepared = ReturnType<typeof prepared>;

interface SetupOptions {
    network?: Network;
    jointFunding?: jest.Mock;
    devnetJoint?: jest.Mock;
}

const setup = ({
    network = Network.MAINNET,
    jointFunding = jest.fn().mockResolvedValue(RENTS),
    devnetJoint = jest.fn().mockResolvedValue(RENTS),
}: SetupOptions = {}) => {
    const legs: Prepared[] = [];
    const prepare = jest.fn(
        (
            ...args: [string, PublicKey, PublicKey, bigint, unknown?, boolean?]
        ) => {
            const leg = prepared(args[2], args[3]);
            legs.push(leg);
            return Promise.resolve(leg);
        },
    );
    const quotes = {
        payable: jest.fn().mockResolvedValue({
            network,
            destination: DESTINATION,
            remaining: 10_000_000n,
        }),
        sponsorFor: jest.fn().mockResolvedValue(SPONSOR),
    };
    const mainnet = {
        prepare: network === Network.MAINNET ? prepare : jest.fn(),
    };
    const devnet = {
        prepare: network === Network.DEVNET ? prepare : jest.fn(),
    };
    const service = new BatchQuotesService(
        quotes as unknown as QuotesService,
        mainnet as unknown as MainnetQuotesService,
        devnet as unknown as DevnetQuotesService,
        {
            assertMainnetBatchFundable: jointFunding,
            assertDevnetBatchFundable: devnetJoint,
        } as unknown as BatchFundingService,
    );
    return {
        service,
        quotes,
        mainnet,
        devnet,
        prepare,
        legs,
        jointFunding,
        devnetJoint,
    };
};

const batch = (
    service: BatchQuotesService,
    legs: [string, bigint][],
    sponsored?: boolean,
) =>
    service.create(INTENT_ID, {
        owner: owner.toBase58(),
        legs: legs.map(([mint, out]) => ({
            mint,
            outUsdcMinor: out.toString(),
        })),
        sponsored,
    });

describe('BatchQuotesService.create', () => {
    it('mainnet: prepares each leg for its exact share, checks the SOL jointly, then books them in order', async () => {
        const { service, prepare, legs, jointFunding } = setup();

        const { quotes } = await batch(service, [
            [BONK, 6_000_000n],
            [USDC, 4_000_000n],
        ]);

        expect(prepare.mock.calls).toEqual([
            [
                DESTINATION,
                owner,
                new PublicKey(BONK),
                6_000_000n,
                undefined,
                true,
            ],
            [
                DESTINATION,
                owner,
                new PublicKey(USDC),
                4_000_000n,
                undefined,
                true,
            ],
        ]);
        expect(jointFunding).toHaveBeenCalledWith(
            owner,
            legs.map((l) => ({ mint: l.mint, payment: l.needs })),
        );
        const lastPrepare = Math.max(...prepare.mock.invocationCallOrder);
        expect(jointFunding.mock.invocationCallOrder[0]).toBeGreaterThan(
            lastPrepare,
        );
        expect(legs[0].book.mock.invocationCallOrder[0]).toBeGreaterThan(
            jointFunding.mock.invocationCallOrder[0],
        );
        expect(quotes).toEqual([
            { quoteId: `${INTENT_ID}:${BONK}` },
            { quoteId: `${INTENT_ID}:${USDC}` },
        ]);
        // A shared account's rent is stated once, on the leg the joint check gives it to.
        expect(legs.map((l) => l.book.mock.calls[0])).toEqual([
            [INTENT_ID, RENTS[0]],
            [INTENT_ID, RENTS[1]],
        ]);
    });

    it('books nothing when the legs together need more SOL than the buyer holds', async () => {
        const { service, legs } = setup({
            jointFunding: jest
                .fn()
                .mockRejectedValue(
                    new PayError(PayErrorCode.INSUFFICIENT_BALANCE),
                ),
        });

        await expect(
            batch(service, [
                [BONK, 6_000_000n],
                [SOL, 4_000_000n],
            ]),
        ).rejects.toMatchObject({ code: PayErrorCode.INSUFFICIENT_BALANCE });
        expect(legs).toHaveLength(2);
        for (const leg of legs) expect(leg.book).not.toHaveBeenCalled();
    });

    it('books nothing when any leg fails to build', async () => {
        const { service, prepare, legs } = setup();
        prepare.mockImplementationOnce(() =>
            Promise.reject(new PayError(PayErrorCode.ROUTE_UNAVAILABLE)),
        );

        await expect(
            batch(service, [
                [BONK, 6_000_000n],
                [USDC, 4_000_000n],
            ]),
        ).rejects.toMatchObject({ code: PayErrorCode.ROUTE_UNAVAILABLE });
        for (const leg of legs) expect(leg.book).not.toHaveBeenCalled();
    });

    it('sponsored: gates the relayer once for every leg and skips the joint SOL check', async () => {
        const { service, quotes, prepare, jointFunding, legs } = setup();

        await batch(
            service,
            [
                [BONK, 6_000_000n],
                [USDC, 4_000_000n],
            ],
            true,
        );

        expect(quotes.sponsorFor).toHaveBeenCalledWith(
            Network.MAINNET,
            owner,
            2,
        );
        // F3: only leg 0 repays the shared USDC accounts' rent; the others are told it's covered.
        expect(prepare.mock.calls.map((call) => call[4])).toEqual([
            SPONSOR,
            { ...SPONSOR, sharedRentCovered: true },
        ]);
        expect(jointFunding).not.toHaveBeenCalled();
        for (const leg of legs)
            expect(leg.book).toHaveBeenCalledWith(INTENT_ID);
    });

    it('a single unsponsored leg needs no joint check and keeps its own rent', async () => {
        const { service, jointFunding, legs } = setup();

        await batch(service, [[BONK, 10_000_000n]]);

        expect(jointFunding).not.toHaveBeenCalled();
        expect(legs[0].book).toHaveBeenCalledWith(INTENT_ID);
    });

    it('devnet: prepares each leg on devnet (no exact-share flag) and checks their SOL jointly', async () => {
        const { service, devnet, mainnet, jointFunding, devnetJoint, legs } =
            setup({ network: Network.DEVNET });
        const DEVNET_USDC = USDC_MINT[Network.DEVNET];

        await batch(service, [
            [DEVNET_USDC, 4_000_000n],
            [SOL, 6_000_000n],
        ]);

        expect(devnet.prepare.mock.calls).toEqual([
            [
                DESTINATION,
                owner,
                new PublicKey(DEVNET_USDC),
                4_000_000n,
                undefined,
            ],
            [DESTINATION, owner, NATIVE_MINT, 6_000_000n, undefined],
        ]);
        expect(mainnet.prepare).not.toHaveBeenCalled();
        expect(jointFunding).not.toHaveBeenCalled();
        expect(devnetJoint).toHaveBeenCalledWith(
            owner,
            new PublicKey(DESTINATION),
            legs.map((l) => ({ mint: l.mint, amount: l.needs.inBaseUnits })),
        );
        expect(legs.map((l) => l.book.mock.calls[0][1])).toEqual(RENTS);
    });

    it('devnet: books nothing when the legs together need more SOL than the buyer holds', async () => {
        const { service, legs } = setup({
            network: Network.DEVNET,
            devnetJoint: jest
                .fn()
                .mockRejectedValue(
                    new PayError(PayErrorCode.INSUFFICIENT_BALANCE),
                ),
        });

        await expect(
            batch(service, [
                [USDC_MINT[Network.DEVNET], 4_000_000n],
                [SOL, 6_000_000n],
            ]),
        ).rejects.toMatchObject({ code: PayErrorCode.INSUFFICIENT_BALANCE });
        for (const leg of legs) expect(leg.book).not.toHaveBeenCalled();
    });

    it.each<[string, [string, bigint][]]>([
        [
            'legs above what remains',
            [
                [BONK, 4_000_000n],
                [USDC, 6_000_001n],
            ],
        ],
        [
            'the same mint twice',
            [
                [BONK, 1_000_000n],
                [BONK, 1_000_000n],
            ],
        ],
    ])(
        'refuses %s as VALIDATION before the relayer or any build',
        async (_label, legs) => {
            const { service, quotes, prepare } = setup();

            await expect(batch(service, legs, true)).rejects.toMatchObject({
                code: PayErrorCode.VALIDATION,
            });
            expect(quotes.sponsorFor).not.toHaveBeenCalled();
            expect(prepare).not.toHaveBeenCalled();
        },
    );

    it('passes an unpayable invoice through', async () => {
        const { service, quotes, prepare } = setup();
        quotes.payable.mockRejectedValue(
            new PayError(PayErrorCode.INVOICE_NOT_PAYABLE),
        );

        await expect(batch(service, [[BONK, 1n]])).rejects.toMatchObject({
            code: PayErrorCode.INVOICE_NOT_PAYABLE,
        });
        expect(prepare).not.toHaveBeenCalled();
    });
});
