import { NATIVE_MINT } from '@solana/spl-token';
import type { ParsedTransactionWithMeta } from '@solana/web3.js';
import { ActivityKind } from '../../../common/enums/market';

export interface BalanceChange {
    mint: string;
    delta: bigint;
    decimals: number;
}

const SOL_DECIMALS = 9;

const abs = (v: bigint): bigint => (v < 0n ? -v : v);

/** The owner's own balance changes in one transaction; the fee it paid is added back. */
export const changesOf = (
    tx: ParsedTransactionWithMeta,
    owner: string,
): BalanceChange[] => {
    const meta = tx.meta;
    if (!meta) return [];
    const keys = tx.transaction.message.accountKeys.map((k) =>
        k.pubkey.toBase58(),
    );
    const index = keys.indexOf(owner);
    const changes = new Map<string, BalanceChange>();
    if (index >= 0) {
        const fee = index === 0 ? BigInt(meta.fee) : 0n;
        const delta =
            BigInt(meta.postBalances[index]) -
            BigInt(meta.preBalances[index]) +
            fee;
        changes.set(NATIVE_MINT.toBase58(), {
            mint: NATIVE_MINT.toBase58(),
            delta,
            decimals: SOL_DECIMALS,
        });
    }
    const add = (rows: typeof meta.preTokenBalances, sign: bigint): void => {
        for (const row of rows ?? []) {
            if (row.owner !== owner) continue;
            const prev = changes.get(row.mint);
            const amount = BigInt(row.uiTokenAmount.amount) * sign;
            changes.set(row.mint, {
                mint: row.mint,
                delta: (prev?.delta ?? 0n) + amount,
                decimals: row.uiTokenAmount.decimals,
            });
        }
    };
    add(meta.preTokenBalances, -1n);
    add(meta.postTokenBalances, 1n);
    return [...changes.values()]
        .filter((c) => c.delta !== 0n)
        .sort((a, b) => (abs(b.delta) > abs(a.delta) ? 1 : -1));
};

/** Received, sent or swapped, read from the signs of the owner's changes. */
export const kindOf = (changes: BalanceChange[]): ActivityKind => {
    if (changes.length === 0) return ActivityKind.OTHER;
    const up = changes.some((c) => c.delta > 0n);
    const down = changes.some((c) => c.delta < 0n);
    if (up && down) return ActivityKind.SWAP;
    return up ? ActivityKind.RECEIVED : ActivityKind.SENT;
};

export const magnitude = abs;
