import { createHash } from 'node:crypto';
import {
    Keypair,
    SystemProgram,
    Transaction,
    TransactionMessage,
    VersionedTransaction,
} from '@solana/web3.js';
import { messageHash } from './message-hash';

const payer = Keypair.generate();
const blockhash = Keypair.generate().publicKey.toBase58();
const transfer = (lamports: number) =>
    SystemProgram.transfer({
        fromPubkey: payer.publicKey,
        toPubkey: payer.publicKey,
        lamports,
    });

describe('messageHash', () => {
    it('hashes the legacy message bytes, unchanged by signing', () => {
        const tx = new Transaction({
            feePayer: payer.publicKey,
            recentBlockhash: blockhash,
        }).add(transfer(1));
        const before = messageHash(tx);
        tx.sign(payer);

        expect(messageHash(tx)).toBe(before);
        expect(before).toBe(
            createHash('sha256').update(tx.serializeMessage()).digest('hex'),
        );
    });

    it('hashes the v0 message bytes, and any change to the message changes it', () => {
        const v0 = (lamports: number) =>
            new VersionedTransaction(
                new TransactionMessage({
                    payerKey: payer.publicKey,
                    recentBlockhash: blockhash,
                    instructions: [transfer(lamports)],
                }).compileToV0Message(),
            );

        expect(messageHash(v0(1))).toBe(
            createHash('sha256')
                .update(v0(1).message.serialize())
                .digest('hex'),
        );
        expect(messageHash(v0(2))).not.toBe(messageHash(v0(1)));
    });
});
