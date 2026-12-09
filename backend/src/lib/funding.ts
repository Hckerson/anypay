import { SOL_FEE_HEADROOM_LAMPORTS } from '../common/enums/checkout';
import { PayErrorCode } from '../common/enums/pay';

/**
 * The funding rules, with no I/O: can this wallet pay this amount? Each returns null when
 * it can, or the PayErrorCode that explains why not. The funding services feed them chain
 * reads before a quote; the scan feeds them the same inputs to decide "covers".
 * `rentExempt` is the rent-exempt minimum of an empty account (0 bytes): every payer keeps it.
 */
export type Shortfall =
    PayErrorCode.INSUFFICIENT_BALANCE | PayErrorCode.AMOUNT_TOO_SMALL | null;

export interface DevnetSolFunding {
    lamports: bigint;
    amount: bigint;
    vendorLamports: bigint;
    rentExempt: bigint;
}

export interface DevnetTokenFunding {
    tokens: bigint;
    lamports: bigint;
    amount: bigint;
    /** Rent for the vendor's token account when it does not exist yet, else 0. */
    vendorAtaRent: bigint;
    rentExempt: bigint;
}

export interface MainnetNeeds {
    nativeInput: boolean;
    inBaseUnits: bigint;
    feeLamports: bigint;
    tipLamports: bigint;
    /** Σ rent of the accounts the transaction creates that do not exist yet. */
    missingAtaRent: bigint;
    rentExempt: bigint;
}

export interface MainnetFunding extends MainnetNeeds {
    lamports: bigint;
    tokens: bigint;
}

/** Sponsored: the relayer pays fee and rent, so `amount` is the bill + reimbursement in the input token. */
export interface SponsoredFunding {
    tokens: bigint;
    amount: bigint;
}

export type FundingCheck =
    | ({ kind: 'devnetSol' } & DevnetSolFunding)
    | ({ kind: 'devnetToken' } & DevnetTokenFunding)
    | ({ kind: 'mainnet' } & MainnetFunding)
    | ({ kind: 'sponsored' } & SponsoredFunding);

/**
 * Devnet native SOL: amount + fee headroom, and the payer stays rent-exempt (the headroom
 * exceeds the real fee, so it never ends at exactly 0). A transfer that leaves an empty
 * vendor wallet below rent exemption is rejected on-chain.
 */
export const devnetSolShortfall = ({
    lamports,
    amount,
    vendorLamports,
    rentExempt,
}: DevnetSolFunding): Shortfall => {
    if (lamports < amount + SOL_FEE_HEADROOM_LAMPORTS + rentExempt) {
        return PayErrorCode.INSUFFICIENT_BALANCE;
    }
    if (vendorLamports === 0n && amount < rentExempt) {
        return PayErrorCode.AMOUNT_TOO_SMALL;
    }
    return null;
};

/** Devnet USDC: the tokens, plus SOL for the fee, a new vendor account and the payer's own rent. */
export const devnetTokenShortfall = ({
    tokens,
    lamports,
    amount,
    vendorAtaRent,
    rentExempt,
}: DevnetTokenFunding): Shortfall =>
    tokens < amount ||
    lamports < SOL_FEE_HEADROOM_LAMPORTS + vendorAtaRent + rentExempt
        ? PayErrorCode.INSUFFICIENT_BALANCE
        : null;

/**
 * Mainnet lamports: native input + fee + tip + new-account rent + the payer's own rent.
 * Ending at exactly 0 is not planned for: the fee is an upper bound and Jupiter refunds wSOL rent.
 * A payer whose lamports never move (sponsored: the relayer pays) needs none, not even rent.
 */
export const mainnetLamportsNeeded = (n: MainnetNeeds): bigint => {
    const spent =
        (n.nativeInput ? n.inBaseUnits : 0n) +
        n.feeLamports +
        n.tipLamports +
        n.missingAtaRent;
    return spent === 0n ? 0n : spent + n.rentExempt;
};

/** Mainnet input tokens: the (padded) swap input for an SPL token; native SOL is counted in lamports. */
export const mainnetTokensNeeded = ({
    nativeInput,
    inBaseUnits,
}: Pick<MainnetNeeds, 'nativeInput' | 'inBaseUnits'>): bigint =>
    nativeInput ? 0n : inBaseUnits;

export const mainnetShortfall = (f: MainnetFunding): Shortfall =>
    f.lamports < mainnetLamportsNeeded(f) || f.tokens < mainnetTokensNeeded(f)
        ? PayErrorCode.INSUFFICIENT_BALANCE
        : null;

/**
 * Sponsored (SPL input only): just the tokens. No fee headroom, no payer rent, no vendor-account
 * rent and no AMOUNT_TOO_SMALL: the relayer pays them all and creates the vendor's account.
 */
export const sponsoredShortfall = ({
    tokens,
    amount,
}: SponsoredFunding): Shortfall =>
    tokens < amount ? PayErrorCode.INSUFFICIENT_BALANCE : null;

export const fundingShortfall = (check: FundingCheck): Shortfall => {
    switch (check.kind) {
        case 'devnetSol':
            return devnetSolShortfall(check);
        case 'devnetToken':
            return devnetTokenShortfall(check);
        case 'mainnet':
            return mainnetShortfall(check);
        case 'sponsored':
            return sponsoredShortfall(check);
    }
};

/** For the scan: the token can pay the bill under exactly the rules the quote enforces. */
export const covers = (check: FundingCheck): boolean =>
    fundingShortfall(check) === null;
