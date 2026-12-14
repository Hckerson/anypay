import { Transaction, VersionedTransaction } from "@solana/web3.js";
import {
    FEE_PAYER_CHANGED,
    SIGNER_UNAVAILABLE,
} from "@/lib/pay/constants";

export type AnyTransaction = Transaction | VersionedTransaction;

export type WalletSigner = {
    signTransaction?: <T extends AnyTransaction>(transaction: T) => Promise<T>;
    signAllTransactions?: <T extends AnyTransaction>(
        transactions: T[],
    ) => Promise<T[]>;
};

const LEGACY = "legacy";
const CHUNK = 0x8000;

export const fromBase64 = (encoded: string): Uint8Array => {
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
};

export const toBase64 = (bytes: Uint8Array): string => {
    let binary = "";
    for (let start = 0; start < bytes.length; start += CHUNK) {
        binary += String.fromCharCode(...bytes.subarray(start, start + CHUNK));
    }
    return btoa(binary);
};

export const decodeTransaction = (encoded: string): AnyTransaction => {
    const bytes = fromBase64(encoded);
    const versioned = VersionedTransaction.deserialize(bytes);
    return versioned.message.version === LEGACY
        ? Transaction.from(bytes)
        : versioned;
};

export const feePayerOf = (transaction: AnyTransaction): string | null =>
    transaction instanceof VersionedTransaction
        ? (transaction.message.staticAccountKeys[0]?.toBase58() ?? null)
        : (transaction.feePayer?.toBase58() ?? null);

export const encodeTransaction = (transaction: AnyTransaction): string =>
    transaction instanceof VersionedTransaction
        ? toBase64(transaction.serialize())
        : toBase64(
              transaction.serialize({
                  requireAllSignatures: false,
                  verifySignatures: false,
              }),
          );

const signEach = async (
    signer: WalletSigner,
    transactions: AnyTransaction[],
): Promise<AnyTransaction[]> => {
    if (signer.signAllTransactions) {
        return signer.signAllTransactions(transactions);
    }
    const signOne = signer.signTransaction;
    if (!signOne) throw new Error(SIGNER_UNAVAILABLE);
    const signed: AnyTransaction[] = [];
    for (const transaction of transactions) {
        signed.push(await signOne(transaction));
    }
    return signed;
};

export const signAll = async (
    signer: WalletSigner,
    encoded: string[],
): Promise<string[]> => {
    const transactions = encoded.map(decodeTransaction);
    const payers = transactions.map(feePayerOf);
    const signed = await signEach(signer, transactions);

    if (
        signed.length !== transactions.length ||
        signed.some((transaction, index) => feePayerOf(transaction) !== payers[index])
    ) {
        throw new Error(FEE_PAYER_CHANGED);
    }

    return signed.map(encodeTransaction);
};
