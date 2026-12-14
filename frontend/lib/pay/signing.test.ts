import { describe, expect, it, vi } from "vitest";
import {
    Keypair,
    SystemProgram,
    Transaction,
    TransactionMessage,
    VersionedTransaction,
} from "@solana/web3.js";
import { FEE_PAYER_CHANGED, SIGNER_UNAVAILABLE } from "@/lib/pay/constants";
import {
    decodeTransaction,
    feePayerOf,
    fromBase64,
    signAll,
    toBase64,
    type AnyTransaction,
    type WalletSigner,
} from "./signing";

const relayer = Keypair.generate();
const owner = Keypair.generate();
const blockhash = Keypair.generate().publicKey.toBase58();

const transfer = () =>
    SystemProgram.transfer({
        fromPubkey: owner.publicKey,
        toPubkey: Keypair.generate().publicKey,
        lamports: 1,
    });

const legacy = () => {
    const transaction = new Transaction({
        feePayer: relayer.publicKey,
        recentBlockhash: blockhash,
    }).add(transfer());
    return toBase64(
        transaction.serialize({ requireAllSignatures: false, verifySignatures: false }),
    );
};

const versioned = () =>
    toBase64(
        new VersionedTransaction(
            new TransactionMessage({
                payerKey: relayer.publicKey,
                recentBlockhash: blockhash,
                instructions: [transfer()],
            }).compileToV0Message(),
        ).serialize(),
    );

const signAsOwner = <T extends AnyTransaction>(transaction: T): T => {
    if (transaction instanceof VersionedTransaction) transaction.sign([owner]);
    else transaction.partialSign(owner);
    return transaction;
};

const hasOwnerSignature = (encoded: string) => {
    const transaction = decodeTransaction(encoded);
    return transaction instanceof VersionedTransaction
        ? transaction.signatures[1].some((byte) => byte !== 0)
        : transaction.signatures.some(
              (entry) => entry.publicKey.equals(owner.publicKey) && entry.signature,
          );
};

describe("wallet signing", () => {
    it("round-trips base64 bytes", () => {
        const bytes = new Uint8Array([0, 1, 254, 255, 128]);
        expect(fromBase64(toBase64(bytes))).toEqual(bytes);
    });

    it("decodes legacy and versioned transactions and keeps the fee payer", () => {
        const a = decodeTransaction(legacy());
        const b = decodeTransaction(versioned());

        expect(a).toBeInstanceOf(Transaction);
        expect(b).toBeInstanceOf(VersionedTransaction);
        expect(feePayerOf(a)).toBe(relayer.publicKey.toBase58());
        expect(feePayerOf(b)).toBe(relayer.publicKey.toBase58());
    });

    it("signs every transaction in one signAllTransactions approval", async () => {
        const approvals = vi.fn();
        const signer: WalletSigner = {
            signAllTransactions: async <T extends AnyTransaction>(txs: T[]) => {
                approvals();
                return txs.map(signAsOwner);
            },
        };

        const signed = await signAll(signer, [legacy(), versioned()]);

        expect(approvals).toHaveBeenCalledTimes(1);
        expect(signed).toHaveLength(2);
        expect(signed.every(hasOwnerSignature)).toBe(true);
        expect(signed.map((tx) => feePayerOf(decodeTransaction(tx)))).toEqual([
            relayer.publicKey.toBase58(),
            relayer.publicKey.toBase58(),
        ]);
    });

    it("falls back to signing one at a time, in order", async () => {
        const order: string[] = [];
        const signer: WalletSigner = {
            signTransaction: async <T extends AnyTransaction>(tx: T) => {
                order.push(tx instanceof VersionedTransaction ? "v0" : "legacy");
                return signAsOwner(tx);
            },
        };

        const signed = await signAll(signer, [legacy(), versioned()]);

        expect(order).toEqual(["legacy", "v0"]);
        expect(signed.every(hasOwnerSignature)).toBe(true);
    });

    it("refuses a wallet that changed the fee payer", async () => {
        const signer: WalletSigner = {
            signAllTransactions: async <T extends AnyTransaction>(txs: T[]) =>
                txs.map((tx) => {
                    if (tx instanceof Transaction) tx.feePayer = owner.publicKey;
                    return tx;
                }),
        };

        await expect(signAll(signer, [legacy()])).rejects.toThrow(FEE_PAYER_CHANGED);
    });

    it("refuses a wallet that cannot sign", async () => {
        await expect(signAll({}, [legacy()])).rejects.toThrow(SIGNER_UNAVAILABLE);
    });
});
