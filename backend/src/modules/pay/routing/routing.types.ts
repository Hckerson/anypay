import type { JupiterInstruction } from './jupiter.schema';

export interface ExactOutQuoteInput {
    inputMint: string;
    outUsdcMinor: bigint;
    taker: string;
}

/** JSON-safe summary of the route, fit for `QuoteSnapshot.route` (a type alias, so Prisma accepts it as JSON). */
export type RouteSummary = {
    router: string | null;
    swapType: string | null;
    priceImpactPct: string | null;
    hops: { label: string; percent: number }[];
};

export interface ExactOutQuote {
    inAmount: bigint;
    outUsdcMinor: bigint;
    route: RouteSummary;
}

export interface ExactInBuildInput {
    inputMint: string;
    inAmount: bigint;
    taker: string;
    destinationTokenAccount: string;
    slippageBps: number;
    /** Pays the fee and rent of Jupiter's setup (the relayer, on a sponsored payment); default the taker. */
    payer?: string;
    /** Caps the route's accounts so the transaction fits one packet; default Jupiter's own. */
    maxAccounts?: number;
}

/** Raw Jupiter instructions, in execution order by group; the quote engine assembles the transaction. */
export interface ExactInBuild {
    inAmount: bigint;
    outAmount: bigint;
    minOutAmount: bigint;
    instructions: {
        computeBudget: JupiterInstruction[];
        setup: JupiterInstruction[];
        swap: JupiterInstruction;
        cleanup: JupiterInstruction | null;
        other: JupiterInstruction[];
        tip: JupiterInstruction | null;
    };
    addressLookupTableAddresses: string[];
}
