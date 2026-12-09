import {
    type Keypair,
    type PublicKey,
    Transaction,
    type TransactionError,
    VersionedTransaction,
} from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { BLOCKHASH_NOT_FOUND_KIND } from '../../../common/enums/sponsor';
import { encodeBase58 } from '../../../lib/base58';
import { messageHash } from './message-hash';
import { isInsufficientFunds } from './rpc-errors';

export type SponsoredTransaction = Transaction | VersionedTransaction;

export interface Cosigned {
    /** The fee payer's (relayer's) signature: the transaction id. */
    signature: string;
    /** Fully signed wire bytes, ready for sendSigned. */
    raw: Buffer;
}

/** A simulation error's kind: its string form, or its only key ({ InstructionError: … }). */
const kindOf = (err: TransactionError): string | undefined =>
    typeof err === 'string'
        ? err
        : err && typeof err === 'object'
          ? Object.keys(err)[0]
          : undefined;

/**
 * What a failed pre-co-sign simulation tells the buyer: the quote's blockhash aged out
 * (QUOTE_EXPIRED), their wallet can't fund it (INSUFFICIENT_BALANCE), or it fails anyway.
 */
export const simulationError = (
    err: TransactionError,
    logs: string[] | null,
): PayErrorCode => {
    const errKind = kindOf(err);
    if (errKind === BLOCKHASH_NOT_FOUND_KIND) return PayErrorCode.QUOTE_EXPIRED;
    return isInsufficientFunds({ errKind, text: logs ?? [] })
        ? PayErrorCode.INSUFFICIENT_BALANCE
        : PayErrorCode.SIMULATION_FAILED;
};

/** Simulation takes a VersionedTransaction; a legacy one is wrapped, signatures zeroed. */
export const simulationForm = (
    transaction: SponsoredTransaction,
): VersionedTransaction =>
    transaction instanceof VersionedTransaction
        ? transaction
        : new VersionedTransaction(transaction.compileMessage());

const feePayerOf = (transaction: SponsoredTransaction): PublicKey =>
    transaction instanceof VersionedTransaction
        ? transaction.message.staticAccountKeys[0]
        : transaction.compileMessage().accountKeys[0];

/**
 * The transaction is exactly the quoted message with the relayer as fee payer. A legacy
 * transaction with no fee payer can't compile a message, so it never matches.
 */
export const matchesQuote = (
    transaction: SponsoredTransaction,
    quotedHash: string,
    relayer: PublicKey,
): boolean => {
    try {
        return (
            messageHash(transaction) === quotedHash &&
            feePayerOf(transaction).equals(relayer)
        );
    } catch {
        return false;
    }
};

/** A sponsored quote booked before allowances existed: a fresh quote prices the relayer's spend. */
export const allowanceOf = (quote: {
    allowanceLamports: bigint | null;
}): bigint => {
    if (quote.allowanceLamports === null) {
        throw new PayError(PayErrorCode.QUOTE_EXPIRED);
    }
    return quote.allowanceLamports;
};

/**
 * The relayer loses at most what its reimbursement priced (fees, rent, tips). More means an
 * account closed since the quote or an unpriced spend: the buyer re-quotes, nothing is signed.
 */
export const assertWithinAllowance = (
    before: bigint,
    after: bigint,
    allowance: bigint,
): void => {
    if (before - after > allowance) {
        throw new PayError(PayErrorCode.QUOTE_EXPIRED, {
            cause: new Error(`relayer loss ${before - after} > ${allowance}`),
        });
    }
};

export const signAsRelayer = (
    transaction: SponsoredTransaction,
    relayer: Keypair,
): Cosigned => {
    try {
        if (transaction instanceof Transaction)
            transaction.partialSign(relayer);
        else transaction.sign([relayer]);
        const signature =
            transaction instanceof Transaction
                ? transaction.signatures[0].signature
                : transaction.signatures[0];
        if (!signature) throw new Error();
        // Legacy serialize() also verifies every signature, the buyer's included.
        const raw = Buffer.from(transaction.serialize());
        return { signature: encodeBase58(signature), raw };
    } catch (error) {
        throw new PayError(PayErrorCode.VALIDATION, { cause: error });
    }
};
