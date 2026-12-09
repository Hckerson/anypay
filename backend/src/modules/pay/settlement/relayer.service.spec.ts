import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    Keypair,
    SystemProgram,
    Transaction,
    type TransactionError,
    TransactionMessage,
    VersionedTransaction,
} from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { PayError } from '../../../common/errors/pay.error';
import { Network } from '../../../../generated/prisma/enums';
import { encodeBase58 } from '../../../lib/base58';
import type { DevnetConnection } from './devnet-connection';
import type { MainnetConnection } from './mainnet-connection';
import { messageHash } from './message-hash';
import type { CacheService } from '../../../common/cache/cache.service';
import { CounterStore } from '../../../common/cache/counter-store';
import { RelayerCap } from './relayer-cap';
import { RelayerService } from './relayer.service';

const relayer = Keypair.generate();
const buyer = Keypair.generate();
const blockhash = encodeBase58(Keypair.generate().publicKey.toBytes());
const transfer = SystemProgram.transfer({
    fromPubkey: buyer.publicKey,
    toPubkey: Keypair.generate().publicKey,
    lamports: 1,
});

const legacyTx = (feePayer = relayer.publicKey) => {
    const tx = new Transaction({ feePayer, recentBlockhash: blockhash });
    tx.add(transfer);
    tx.partialSign(buyer);
    return tx;
};

const v0Tx = () => {
    const tx = new VersionedTransaction(
        new TransactionMessage({
            payerKey: relayer.publicKey,
            recentBlockhash: blockhash,
            instructions: [transfer],
        }).compileToV0Message(),
    );
    tx.sign([buyer]);
    return tx;
};

const FEE = 10_000;
const ATA_RENT = 2_039_280;

interface SetupOptions {
    enabled?: string;
    lamports?: number;
    simErr?: TransactionError | null;
    logs?: string[];
    /** Lamports the simulation takes from the relayer (fee included); null = no post-state. */
    loss?: number | null;
    /** A real cap instead of the mock. */
    realCap?: RelayerCap;
}

const setup = ({
    enabled = 'true',
    lamports = 1_000_000_000,
    simErr = null,
    logs = [],
    loss = FEE,
    realCap,
}: SetupOptions = {}) => {
    const rpc = {
        getBalance: jest.fn().mockResolvedValue(lamports),
        simulateTransaction: jest.fn().mockResolvedValue({
            value: {
                err: simErr,
                logs,
                accounts:
                    loss === null ? null : [{ lamports: lamports - loss }],
            },
        }),
    };
    const connection = {
        run: jest.fn((op: (c: typeof rpc) => unknown) => op(rpc)),
    };
    const cap = {
        assertUnder: jest.fn().mockResolvedValue(undefined),
        claim: jest.fn().mockResolvedValue(undefined),
    };
    const config = new ConfigService({
        SPONSOR_ENABLED: enabled === 'true',
        RELAYER_SECRET_KEY_DEVNET: encodeBase58(relayer.secretKey),
        RELAYER_MIN_LAMPORTS: 50_000_000,
    });
    const service = new RelayerService(
        config,
        connection as unknown as DevnetConnection,
        connection as unknown as MainnetConnection,
        realCap ?? (cap as unknown as RelayerCap),
    );
    return { service, rpc, cap };
};

const quoteFor = (
    tx: Transaction | VersionedTransaction,
    allowanceLamports: bigint | null = BigInt(FEE),
) => ({
    id: 'quote-1',
    messageHash: messageHash(tx),
    owner: buyer.publicKey.toBase58(),
    allowanceLamports,
});

const codeOf = (promise: Promise<unknown>) =>
    promise.then(
        () => 'resolved',
        (e: unknown) => (e as PayError).code,
    );

describe('RelayerService', () => {
    beforeEach(() => jest.spyOn(Logger.prototype, 'warn').mockImplementation());
    afterEach(() => jest.restoreAllMocks());

    it.each([
        ['legacy', legacyTx],
        ['v0', v0Tx],
    ])(
        'co-signs a quoted %s transaction, keeping the buyer signature',
        async (_, make) => {
            const { service, cap } = setup();
            const tx = make();

            const { signature, raw } = await service.cosign(
                Network.DEVNET,
                tx,
                quoteFor(tx),
            );

            const sent = VersionedTransaction.deserialize(raw);
            expect(encodeBase58(sent.signatures[0])).toBe(signature);
            expect(sent.signatures[1]).not.toEqual(new Uint8Array(64));
            expect(cap.claim).toHaveBeenCalledWith(
                Network.DEVNET,
                buyer.publicKey.toBase58(),
                'quote-1',
                BigInt(FEE),
            );
        },
    );

    it('refuses a transaction whose message differs from the quote', async () => {
        const { service, rpc } = setup();
        const quoted = legacyTx();
        const other = new Transaction({
            feePayer: relayer.publicKey,
            recentBlockhash: blockhash,
        }).add(transfer, transfer);

        expect(
            await codeOf(
                service.cosign(Network.DEVNET, other, quoteFor(quoted)),
            ),
        ).toBe(PayErrorCode.VALIDATION);
        expect(rpc.simulateTransaction).not.toHaveBeenCalled();
    });

    it('refuses a transaction whose fee payer is not the relayer', async () => {
        const { service } = setup();
        const tx = legacyTx(buyer.publicKey);
        expect(
            await codeOf(service.cosign(Network.DEVNET, tx, quoteFor(tx))),
        ).toBe(PayErrorCode.VALIDATION);
    });

    it.each([
        [
            { InstructionError: [0, { Custom: 1 }] },
            [],
            PayErrorCode.SIMULATION_FAILED,
        ],
        ['BlockhashNotFound', [], PayErrorCode.QUOTE_EXPIRED],
        [
            { InstructionError: [0, { Custom: 1 }] },
            ['Program log: Error: insufficient funds'],
            PayErrorCode.INSUFFICIENT_BALANCE,
        ],
    ])(
        'never signs after a failed simulation (%j)',
        async (simErr, logs, code) => {
            const { service } = setup({ simErr, logs });
            const tx = legacyTx();

            expect(
                await codeOf(service.cosign(Network.DEVNET, tx, quoteFor(tx))),
            ).toBe(code);
            expect(tx.signatures[0].signature).toBeNull();
        },
    );

    it('refuses below the balance floor, at quote and at co-sign time', async () => {
        const { service, cap } = setup({ lamports: 49_999_999 });
        const tx = legacyTx();

        expect(
            await codeOf(service.assertCanSponsor(Network.DEVNET, 'owner')),
        ).toBe(PayErrorCode.SPONSOR_UNAVAILABLE);
        expect(
            await codeOf(service.cosign(Network.DEVNET, tx, quoteFor(tx))),
        ).toBe(PayErrorCode.SPONSOR_UNAVAILABLE);
        expect(cap.claim).not.toHaveBeenCalled();
    });

    it('passes a cap refusal through and does not simulate', async () => {
        const { service, cap, rpc } = setup();
        cap.claim.mockRejectedValue(
            new PayError(PayErrorCode.RATE_LIMITED, { retryAfter: 60 }),
        );
        const tx = legacyTx();

        expect(
            await codeOf(service.cosign(Network.DEVNET, tx, quoteFor(tx))),
        ).toBe(PayErrorCode.RATE_LIMITED);
        expect(rpc.simulateTransaction).not.toHaveBeenCalled();
    });

    it('is unavailable when sponsoring is off or the network has no key', () => {
        expect(() =>
            setup({ enabled: 'false' }).service.publicKey(Network.DEVNET),
        ).toThrow(new PayError(PayErrorCode.SPONSOR_UNAVAILABLE));
        expect(() => setup().service.publicKey(Network.MAINNET)).toThrow(
            new PayError(PayErrorCode.SPONSOR_UNAVAILABLE),
        );
        expect(setup().service.publicKey(Network.DEVNET)).toEqual(
            relayer.publicKey,
        );
    });

    it('passes the batch leg count to the cap (1 by default)', async () => {
        const { service, cap } = setup();
        await service.assertCanSponsor(Network.DEVNET, 'owner', 3);
        await service.assertCanSponsor(Network.DEVNET, 'owner');
        expect(cap.assertUnder).toHaveBeenNthCalledWith(
            1,
            Network.DEVNET,
            'owner',
            3,
        );
        expect(cap.assertUnder).toHaveBeenNthCalledWith(
            2,
            Network.DEVNET,
            'owner',
            1,
        );
    });

    describe('relayer spend allowance', () => {
        const refusedUnsigned = async (
            tx: Transaction,
            options: SetupOptions,
            allowance: bigint | null = BigInt(FEE),
        ) => {
            const { service } = setup(options);
            const code = await codeOf(
                service.cosign(Network.DEVNET, tx, quoteFor(tx, allowance)),
            );
            expect(tx.signatures[0].signature).toBeNull();
            return code;
        };

        it('signs a loss of exactly the allowance', async () => {
            const { service, rpc } = setup({ loss: FEE });
            const tx = legacyTx();
            await service.cosign(Network.DEVNET, tx, quoteFor(tx));
            expect(tx.signatures[0].signature).not.toBeNull();
            expect(rpc.simulateTransaction).toHaveBeenCalledWith(
                expect.anything(),
                expect.objectContaining({
                    accounts: {
                        encoding: 'base64',
                        addresses: [relayer.publicKey.toBase58()],
                    },
                }),
            );
        });

        it('refuses 1 lamport over the allowance', async () => {
            expect(await refusedUnsigned(legacyTx(), { loss: FEE + 1 })).toBe(
                PayErrorCode.QUOTE_EXPIRED,
            );
        });

        it('refuses when an account closed since the quote makes it pay rent', async () => {
            // Quoted with the vendor's account present (no rent), closed before submit.
            expect(
                await refusedUnsigned(legacyTx(), { loss: FEE + ATA_RENT }),
            ).toBe(PayErrorCode.QUOTE_EXPIRED);
        });

        it('refuses a route-level CreateAccount funded by the relayer', async () => {
            const drain = new Transaction({
                feePayer: relayer.publicKey,
                recentBlockhash: blockhash,
            }).add(
                transfer,
                SystemProgram.createAccount({
                    fromPubkey: relayer.publicKey,
                    newAccountPubkey: buyer.publicKey,
                    lamports: 5_000_000,
                    space: 0,
                    programId: SystemProgram.programId,
                }),
            );
            drain.partialSign(buyer);
            expect(
                await refusedUnsigned(drain, { loss: FEE + 5_000_000 }),
            ).toBe(PayErrorCode.QUOTE_EXPIRED);
        });

        it('refuses a sponsored quote with no allowance, before the cap or a simulation', async () => {
            const { service, rpc, cap } = setup();
            const tx = legacyTx();
            expect(
                await codeOf(
                    service.cosign(Network.DEVNET, tx, quoteFor(tx, null)),
                ),
            ).toBe(PayErrorCode.QUOTE_EXPIRED);
            expect(cap.claim).not.toHaveBeenCalled();
            expect(rpc.simulateTransaction).not.toHaveBeenCalled();
        });

        it('refuses when the simulation returns no relayer post-state', async () => {
            expect(await refusedUnsigned(legacyTx(), { loss: null })).toBe(
                PayErrorCode.SIMULATION_FAILED,
            );
        });
    });

    it('race: a duplicate of a refused quote is refused too, and nothing is co-signed', async () => {
        const realCap = new RelayerCap(
            new CounterStore({
                getRedisClient: () => null,
            } as unknown as CacheService),
            new ConfigService({ SPONSOR_CAP_PER_HOUR: 1 }),
        );
        await realCap.claim(
            Network.DEVNET,
            buyer.publicKey.toBase58(),
            'q0',
            1n,
        );
        const { service, rpc } = setup({ realCap });
        const tx = legacyTx();

        const codes = await Promise.all([
            codeOf(service.cosign(Network.DEVNET, tx, quoteFor(tx))),
            codeOf(service.cosign(Network.DEVNET, tx, quoteFor(tx))),
        ]);

        expect(codes).toEqual([
            PayErrorCode.RATE_LIMITED,
            PayErrorCode.RATE_LIMITED,
        ]);
        expect(rpc.simulateTransaction).not.toHaveBeenCalled();
        expect(tx.signatures[0].signature).toBeNull();
    });
});
