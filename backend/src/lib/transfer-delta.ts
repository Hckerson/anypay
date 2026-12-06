import { TransferMismatch } from '../common/enums/verification';

interface KeyLike {
    toBase58(): string;
}

interface TokenBalance {
    mint: string;
    owner?: string;
    uiTokenAmount: { amount: string };
}

/** The parts of a `getTransaction` response this check reads (legacy or v0). */
export interface LandedTransaction {
    meta: {
        err: unknown;
        preBalances: number[];
        postBalances: number[];
        preTokenBalances?: TokenBalance[] | null;
        postTokenBalances?: TokenBalance[] | null;
        loadedAddresses?: { writable: KeyLike[]; readonly: KeyLike[] };
    } | null;
    transaction: { message: { staticAccountKeys: KeyLike[] } };
}

export interface TransferExpectation {
    reference: string;
    destination: string;
    /** SPL mint, or null for native SOL. */
    mint: string | null;
}

export type TransferDelta = { delta: bigint } | { mismatch: TransferMismatch };

const ownedAmount = (
    balances: TokenBalance[] | null | undefined,
    owner: string,
    mint: string,
): bigint =>
    (balances ?? [])
        .filter((b) => b.owner === owner && b.mint === mint)
        .reduce((sum, b) => sum + BigInt(b.uiTokenAmount.amount), 0n);

/**
 * What the destination gained in a landed transaction that carries the reference.
 * Account order is static keys, then loaded writable, then loaded readonly (v0).
 * A token account created in the same transaction is absent from pre balances, so it counts as 0.
 */
export const transferDelta = (
    tx: LandedTransaction,
    expected: TransferExpectation,
): TransferDelta => {
    const { meta } = tx;
    if (!meta || meta.err !== null) {
        return { mismatch: TransferMismatch.FAILED_ON_CHAIN };
    }
    const keys = [
        ...tx.transaction.message.staticAccountKeys,
        ...(meta.loadedAddresses?.writable ?? []),
        ...(meta.loadedAddresses?.readonly ?? []),
    ].map((key) => key.toBase58());
    if (!keys.includes(expected.reference)) {
        return { mismatch: TransferMismatch.NO_REFERENCE };
    }
    let delta = 0n;
    if (expected.mint === null) {
        const index = keys.indexOf(expected.destination);
        if (index >= 0) {
            delta =
                BigInt(meta.postBalances[index]) -
                BigInt(meta.preBalances[index]);
        }
    } else {
        delta =
            ownedAmount(
                meta.postTokenBalances,
                expected.destination,
                expected.mint,
            ) -
            ownedAmount(
                meta.preTokenBalances,
                expected.destination,
                expected.mint,
            );
    }
    return delta > 0n ? { delta } : { mismatch: TransferMismatch.NO_DELTA };
};
