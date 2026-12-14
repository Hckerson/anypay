import { PayErrorCode } from '../common/enums/pay';
import type { Shortfall } from './funding';

/**
 * The funding rule for a batch (a dust plan's legs), with no I/O. Each leg's own check sees
 * the whole wallet, so legs that each fit can still jointly overspend it, and a late leg fails
 * after earlier ones landed. This sums the legs against one wallet instead.
 */
export interface NewAccount {
    address: string;
    rent: bigint;
}

export interface BatchLeg {
    /** Input mint; a batch's legs have distinct mints. */
    mint: string;
    /** Input tokens the leg spends; native SOL is counted in lamportsSpent. */
    tokensNeeded: bigint;
    /** Native input + fee + tip. */
    lamportsSpent: bigint;
    /** Accounts the leg creates that do not exist yet; one several legs create is paid once. */
    newAccounts: readonly NewAccount[];
}

export interface BatchFunding {
    lamports: bigint;
    /** Rent-exempt minimum of an empty account: a payer that spends lamports keeps it. */
    rentExempt: bigint;
    /** Balance per input mint. */
    tokens: Readonly<Record<string, bigint>>;
    legs: readonly BatchLeg[];
}

/**
 * The new-account rent each leg pays. Every leg creates its accounts idempotently, so whichever
 * lands first pays a shared one; it is counted on the first leg in request order, once.
 */
export const legRents = (
    legs: readonly Pick<BatchLeg, 'newAccounts'>[],
): bigint[] => {
    const paid = new Set<string>();
    return legs.map(({ newAccounts }) => {
        const fresh = newAccounts.filter(({ address }) => !paid.has(address));
        for (const { address } of fresh) paid.add(address);
        return fresh.reduce((t, { rent }) => t + rent, 0n);
    });
};

/** Σ spent + each new account's rent once + the payer's rent; 0 when no lamports move (sponsored). */
export const batchLamportsNeeded = ({
    rentExempt,
    legs,
}: Pick<BatchFunding, 'rentExempt' | 'legs'>): bigint => {
    const spent = [
        ...legs.map((l) => l.lamportsSpent),
        ...legRents(legs),
    ].reduce((t, l) => t + l, 0n);
    return spent === 0n ? 0n : spent + rentExempt;
};

export const batchShortfall = (b: BatchFunding): Shortfall => {
    const perMint = new Map<string, bigint>();
    for (const { mint, tokensNeeded } of b.legs) {
        perMint.set(mint, (perMint.get(mint) ?? 0n) + tokensNeeded);
    }
    const tokensShort = [...perMint].some(
        ([mint, need]) => need > 0n && (b.tokens[mint] ?? 0n) < need,
    );
    return tokensShort || b.lamports < batchLamportsNeeded(b)
        ? PayErrorCode.INSUFFICIENT_BALANCE
        : null;
};
