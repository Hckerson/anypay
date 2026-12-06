import { ConfigService } from '@nestjs/config';
import { NATIVE_MINT, getAssociatedTokenAddressSync } from '@solana/spl-token';
import {
    Keypair,
    PublicKey,
    SendTransactionError,
    SystemProgram,
} from '@solana/web3.js';
import {
    ASSOCIATED_TOKEN_PROGRAM_ID,
    TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import { USDC_MINT } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import { DevnetConnection } from './devnet-connection';
import { SettlementService } from './settlement.service';

const BLOCKHASH = Keypair.generate().publicKey.toBase58();
const LAST_VALID_BLOCK_HEIGHT = 4242;
const owner = Keypair.generate().publicKey;
const destination = Keypair.generate().publicKey;
const reference = Keypair.generate().publicKey;
const USDC = new PublicKey(USDC_MINT[Network.DEVNET]);

const connection = {
    getLatestBlockhash: jest.fn().mockResolvedValue({
        blockhash: BLOCKHASH,
        lastValidBlockHeight: LAST_VALID_BLOCK_HEIGHT,
    }),
};
const devnet = {
    run: jest.fn((op: (c: typeof connection) => Promise<unknown>) =>
        op(connection),
    ),
} as unknown as DevnetConnection;
const service = new SettlementService(devnet);

const build = (mint: PublicKey) =>
    service.buildDevnetTransfer({
        owner,
        destination,
        mint,
        amount: 1_500n,
        reference,
    });

describe('SettlementService.buildDevnetTransfer', () => {
    it.each([
        ['native SOL', NATIVE_MINT, SystemProgram.programId, 1],
        ['devnet USDC', USDC, TOKEN_PROGRAM_ID, 2],
    ])(
        '%s: owner pays fees, blockhash pinned, reference read-only on the transfer',
        async (_, mint, program, count) => {
            const { transaction, blockhash, lastValidBlockHeight } =
                await build(mint);
            expect(transaction.feePayer?.equals(owner)).toBe(true);
            expect(transaction.recentBlockhash).toBe(BLOCKHASH);
            expect([blockhash, lastValidBlockHeight]).toEqual([
                BLOCKHASH,
                LAST_VALID_BLOCK_HEIGHT,
            ]);
            expect(transaction.instructions).toHaveLength(count);

            const transfer = transaction.instructions.at(-1)!;
            expect(transfer.programId.equals(program)).toBe(true);
            expect(transfer.keys.at(-1)).toEqual({
                pubkey: reference,
                isSigner: false,
                isWritable: false,
            });
            expect(
                transaction.signatures.every((s) => s.signature === null),
            ).toBe(true);
        },
    );

    it('creates the vendor USDC account idempotently, funded by the buyer', async () => {
        const { transaction } = await build(USDC);
        const [createAta] = transaction.instructions;
        expect(createAta.programId.equals(ASSOCIATED_TOKEN_PROGRAM_ID)).toBe(
            true,
        );
        expect(createAta.keys[0].pubkey.equals(owner)).toBe(true);
        expect(
            createAta.keys[1].pubkey.equals(
                getAssociatedTokenAddressSync(USDC, destination),
            ),
        ).toBe(true);
    });
});

describe('DevnetConnection', () => {
    const withUrl = new DevnetConnection({
        get: () => 'http://127.0.0.1:8899',
    } as unknown as ConfigService);
    const sendError = (message: string) =>
        new SendTransactionError({
            action: 'send',
            signature: '',
            transactionMessage: message,
            logs: [],
        });

    it.each([
        ['an expired blockhash', 'Blockhash not found', 'QUOTE_EXPIRED'],
        [
            'an insufficient-funds simulation',
            'insufficient funds for rent',
            'INSUFFICIENT_BALANCE',
        ],
        [
            'any other simulation failure',
            'custom program error: 0x1771',
            'SIMULATION_FAILED',
        ],
    ])('maps %s to %s', async (_, message, code) => {
        await expect(
            withUrl.run(() => Promise.reject(sendError(message))),
        ).rejects.toMatchObject({ code });
    });

    it('maps any other RPC failure to RPC_UNAVAILABLE', async () => {
        await expect(
            withUrl.run(() => Promise.reject(new TypeError('fetch failed'))),
        ).rejects.toMatchObject({ code: 'RPC_UNAVAILABLE' });
    });

    it('refuses with RPC_UNAVAILABLE when the devnet URL is unset', async () => {
        const unset = new DevnetConnection({
            get: () => undefined,
        } as unknown as ConfigService);
        await expect(unset.run(() => Promise.resolve(1))).rejects.toMatchObject(
            {
                code: 'RPC_UNAVAILABLE',
            },
        );
    });
});
