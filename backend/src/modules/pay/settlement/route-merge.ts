import type { TransactionInstruction } from '@solana/web3.js';
import type { ExactInBuild } from '../routing/routing.types';
import { toInstruction, unitPrice } from './tx-costs';

export interface MergedRoutes {
    /** The highest compute-unit price Jupiter suggested across the builds (µlamports). */
    price: bigint;
    /** Every build's setup, swap, cleanup, other and tip instructions, build by build. */
    route: TransactionInstruction[];
    /** Jupiter's `other` and `tip` instructions: the lamports they send are a tip, never the swap input. */
    extras: TransactionInstruction[];
    /** Every lookup table once. */
    tables: string[];
    /** USDC the builds guarantee together. */
    minOut: bigint;
}

/** One or more Jupiter builds as one route (D1: up to 3 swaps share a transaction). */
export const mergeRoutes = (builds: ExactInBuild[]): MergedRoutes => ({
    price: builds
        .map((b) => unitPrice(b.instructions.computeBudget.map(toInstruction)))
        .reduce((max, p) => (p > max ? p : max), 0n),
    route: builds
        .flatMap(({ instructions: { setup, swap, cleanup, other, tip } }) => [
            ...setup,
            swap,
            ...(cleanup ? [cleanup] : []),
            ...other,
            ...(tip ? [tip] : []),
        ])
        .map(toInstruction),
    // Setup's System transfer wraps a SOL input (already in inBaseUnits), so it stays out.
    extras: builds
        .flatMap(({ instructions: { other, tip } }) => [
            ...other,
            ...(tip ? [tip] : []),
        ])
        .map(toInstruction),
    tables: [...new Set(builds.flatMap((b) => b.addressLookupTableAddresses))],
    minOut: builds.reduce((sum, b) => sum + b.minOutAmount, 0n),
});
