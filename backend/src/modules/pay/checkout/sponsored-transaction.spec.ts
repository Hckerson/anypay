import { createTransferCheckedInstruction } from '@solana/spl-token';
import {
    Keypair,
    Transaction,
    TransactionMessage,
    VersionedTransaction,
} from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { Network } from '../../../../generated/prisma/enums';
import { messageHash } from '../settlement/message-hash';
import { parseSponsored } from './sponsored-transaction';

const buyer = Keypair.generate();
const relayer = Keypair.generate().publicKey;
const blockhash = Keypair.generate().publicKey.toBase58();
const mint = Keypair.generate().publicKey;

/** A buyer-owned token transfer: the buyer signs as owner, the relayer pays the fee. */
const legs = () => [
    createTransferCheckedInstruction(
        Keypair.generate().publicKey,
        mint,
        Keypair.generate().publicKey,
        buyer.publicKey,
        1_000_000n,
        6,
    ),
];

const legacy = (feePayer = relayer) => {
    const tx = new Transaction({ feePayer, recentBlockhash: blockhash }).add(
        ...legs(),
    );
    const hash = messageHash(tx);
    tx.partialSign(buyer);
    return { tx, hash, raw: tx.serialize({ requireAllSignatures: false }) };
};

const v0 = (feePayer = relayer) => {
    const tx = new VersionedTransaction(
        new TransactionMessage({
            payerKey: feePayer,
            recentBlockhash: blockhash,
            instructions: legs(),
        }).compileToV0Message(),
    );
    const hash = messageHash(tx);
    tx.sign([buyer]);
    return { tx, hash, raw: Buffer.from(tx.serialize()) };
};

const quote = (hash: string) => ({
    owner: buyer.publicKey.toBase58(),
    messageHash: hash,
});

const refused = (fn: () => unknown) =>
    expect(fn).toThrow(
        expect.objectContaining({ code: PayErrorCode.VALIDATION }) as Error,
    );

describe('parseSponsored', () => {
    it('accepts the quoted legacy message, relayer as fee payer, signed by the buyer (devnet)', () => {
        const { raw, hash } = legacy();
        const tx = parseSponsored(raw, quote(hash), Network.DEVNET, relayer);
        expect(messageHash(tx)).toBe(hash);
    });

    it('accepts the quoted v0 message on mainnet', () => {
        const { raw, hash } = v0();
        expect(
            messageHash(
                parseSponsored(raw, quote(hash), Network.MAINNET, relayer),
            ),
        ).toBe(hash);
    });

    it('refuses any other message than the one quoted', () => {
        const { raw } = v0();
        refused(() =>
            parseSponsored(
                raw,
                quote('0'.repeat(64)),
                Network.MAINNET,
                relayer,
            ),
        );
    });

    it('refuses a fee payer other than the relayer', () => {
        const { raw, hash } = v0(buyer.publicKey);
        refused(() =>
            parseSponsored(raw, quote(hash), Network.MAINNET, relayer),
        );
    });

    it('refuses a missing or forged buyer signature', () => {
        const unsigned = new VersionedTransaction(
            new TransactionMessage({
                payerKey: relayer,
                recentBlockhash: blockhash,
                instructions: legs(),
            }).compileToV0Message(),
        );
        refused(() =>
            parseSponsored(
                Buffer.from(unsigned.serialize()),
                quote(messageHash(unsigned)),
                Network.MAINNET,
                relayer,
            ),
        );
        const { tx, hash } = v0();
        tx.signatures[1] = new Uint8Array(64).fill(7);
        refused(() =>
            parseSponsored(
                Buffer.from(tx.serialize()),
                quote(hash),
                Network.MAINNET,
                relayer,
            ),
        );
    });

    it('refuses legacy bytes on mainnet and junk anywhere', () => {
        const { raw, hash } = legacy();
        refused(() =>
            parseSponsored(raw, quote(hash), Network.MAINNET, relayer),
        );
        refused(() =>
            parseSponsored(
                Buffer.from('junk'),
                quote(hash),
                Network.DEVNET,
                relayer,
            ),
        );
    });
});
