import {
    createAssociatedTokenAccountIdempotentInstruction,
    createTransferCheckedInstruction,
} from '@solana/spl-token';
import {
    ComputeBudgetProgram,
    type PublicKey,
    type TransactionInstruction,
} from '@solana/web3.js';
import { BPS_DENOMINATOR, USDC_DECIMALS } from '../../../common/enums/money';
import {
    LAMPORTS_PER_SIGNATURE,
    MAX_COMPUTE_UNIT_LIMIT,
    MICRO_LAMPORTS_PER_LAMPORT,
    SPONSORED_CU_HEADROOM_BPS,
    SPONSORED_MAX_UNIT_PRICE,
    SPONSORED_SIGNATURES,
} from '../../../common/enums/solana';
import { ceilDiv } from '../../../lib/money';
import { reimbursementUsdcMinor } from '../../../lib/reimbursement';
import { ataOf } from './keys';

/** Who sponsors a payment and the SOL rate its reimbursement is priced at. */
export interface Sponsor {
    relayer: PublicKey;
    /** CoinGecko's SOL price, USD × 10^PRICE_USD_SCALE. */
    solPriceUsdScaled: bigint;
    /** A later leg of a sponsored batch: leg 0 repays the buyer's and vendor's USDC account rent. */
    sharedRentCovered?: boolean;
}

export interface Settlement {
    usdc: PublicKey;
    owner: PublicKey;
    vendor: PublicKey;
    /** The fee payer: the relayer, or the buyer itself on an unsponsored atomic payment. */
    relayer: PublicKey;
    bill: bigint;
    reimbursement: bigint;
    reference: PublicKey;
}

/**
 * The USDC legs of a sponsored payment, from the buyer's USDC account: create the vendor's
 * account (relayer pays the rent), the bill to the vendor carrying the quote reference, and
 * the reimbursement to the relayer's USDC account (which must already exist).
 */
export const settlementIxs = (s: Settlement): TransactionInstruction[] => {
    const source = ataOf(s.usdc, s.owner);
    const vendorAta = ataOf(s.usdc, s.vendor);
    const bill = createTransferCheckedInstruction(
        source,
        s.usdc,
        vendorAta,
        s.owner,
        s.bill,
        USDC_DECIMALS,
    );
    bill.keys.push({ pubkey: s.reference, isSigner: false, isWritable: false });
    return [
        createAssociatedTokenAccountIdempotentInstruction(
            s.relayer,
            vendorAta,
            s.vendor,
            s.usdc,
        ),
        bill,
        ...(s.reimbursement > 0n
            ? [
                  createTransferCheckedInstruction(
                      source,
                      s.usdc,
                      ataOf(s.usdc, s.relayer),
                      s.owner,
                      s.reimbursement,
                      USDC_DECIMALS,
                  ),
              ]
            : []),
    ];
};

export interface RelayerCost {
    /** Compute-unit limit set on the transaction; 0 when it sets no price. */
    unitLimit: bigint;
    /** µlamports per compute unit. */
    unitPrice: bigint;
    /** Rent of every account the relayer creates that doesn't exist yet. */
    rentLamports: bigint;
    /** Lamports the relayer sends in Jupiter's tip and other instructions. */
    sentLamports?: bigint;
}

/** The relayer's lamports (both signatures, priority at the set limit, rents, tips): its co-sign allowance. */
export const relayerLamportsFor = (cost: RelayerCost): bigint =>
    LAMPORTS_PER_SIGNATURE * SPONSORED_SIGNATURES +
    ceilDiv(cost.unitLimit * cost.unitPrice, MICRO_LAMPORTS_PER_LAMPORT) +
    cost.rentLamports +
    (cost.sentLamports ?? 0n);

/** Those lamports as USDC, at CoinGecko's SOL price plus the margin. */
export const reimbursementFor = (
    cost: RelayerCost,
    solPriceUsdScaled: bigint,
): bigint =>
    reimbursementUsdcMinor(relayerLamportsFor(cost), solPriceUsdScaled);

const min = (a: bigint, b: bigint) => (a < b ? a : b);

/** The compute-unit limit for `used` simulated units: plus the headroom, never past the max. */
export const headroomLimit = (used: bigint): bigint =>
    min(
        ceilDiv(
            used * BigInt(SPONSORED_CU_HEADROOM_BPS),
            BigInt(BPS_DENOMINATOR),
        ),
        MAX_COMPUTE_UNIT_LIMIT,
    );

/** Jupiter's suggested price, capped so the reimbursement ceiling quoted up front holds. */
export const sponsoredPrice = (suggested: bigint): bigint =>
    min(suggested, SPONSORED_MAX_UNIT_PRICE);

/**
 * A sponsored swap, in order: compute budget, the buyer's USDC account (relayer pays), the
 * Jupiter route swapping into it, then the settlement legs out of it.
 */
export const sponsoredSwapIxs = (
    limit: bigint,
    price: bigint,
    route: TransactionInstruction[],
    s: Settlement,
): TransactionInstruction[] => [
    ComputeBudgetProgram.setComputeUnitLimit({ units: Number(limit) }),
    ...(price > 0n
        ? [ComputeBudgetProgram.setComputeUnitPrice({ microLamports: price })]
        : []),
    createAssociatedTokenAccountIdempotentInstruction(
        s.relayer,
        ataOf(s.usdc, s.owner),
        s.owner,
        s.usdc,
    ),
    ...route,
    ...settlementIxs(s),
];
