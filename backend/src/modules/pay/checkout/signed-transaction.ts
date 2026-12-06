import { createPublicKey, verify } from 'node:crypto';
import {
    PublicKey,
    Transaction,
    VersionedTransaction,
    type VersionedMessage,
} from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { ED25519_SPKI_PREFIX } from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import { encodeBase58 } from '../../../lib/base58';

export interface QuoteBinding {
    reference: string;
    blockhash: string;
    /** The buyer wallet the quote was built for: the only payer accepted. */
    owner: string;
}

export interface SignedPayment {
    payer: string;
    /** The fee payer's signature: the transaction's id, known before broadcast. */
    signature: string;
}

const invalid = (): never => {
    throw new PayError(PayErrorCode.VALIDATION);
};

const signatureOf = (bytes: Uint8Array | null | undefined): string =>
    bytes && bytes.some((byte) => byte !== 0) ? encodeBase58(bytes) : invalid();

/** Ed25519 check of one signature over the serialized message, with node:crypto. */
const signedBy = (key: PublicKey, message: Uint8Array, sig: Uint8Array) =>
    verify(
        null,
        message,
        createPublicKey({
            key: Buffer.concat([ED25519_SPKI_PREFIX, key.toBytes()]),
            format: 'der',
            type: 'spki',
        }),
        sig,
    );

/** Devnet quotes are legacy transactions; every signature is checked locally. */
const parseLegacy = (raw: Buffer, quote: QuoteBinding): SignedPayment => {
    let transaction: Transaction;
    try {
        transaction = Transaction.from(raw);
    } catch {
        return invalid();
    }
    const reference = new PublicKey(quote.reference);
    const carriesReference = transaction.instructions.some((ix) =>
        ix.keys.some((key) => key.pubkey.equals(reference)),
    );
    if (
        transaction.recentBlockhash !== quote.blockhash ||
        !carriesReference ||
        !transaction.feePayer ||
        !transaction.verifySignatures()
    ) {
        return invalid();
    }
    return {
        payer: transaction.feePayer.toBase58(),
        signature: signatureOf(transaction.signature),
    };
};

/**
 * Mainnet quotes are v0 (lookup tables), so legacy bytes are refused. The reference
 * is always a static key (a fresh key is in no table). The fee payer's signature is
 * checked here, so a corrupt one never books the quote; the RPC's preflight checks the rest.
 */
const parseV0 = (raw: Buffer, quote: QuoteBinding): SignedPayment => {
    let transaction: VersionedTransaction;
    try {
        transaction = VersionedTransaction.deserialize(raw);
    } catch {
        return invalid();
    }
    const message: VersionedMessage = transaction.message;
    const keys = message.staticAccountKeys;
    const referenceIndex = keys.findIndex(
        (key) => key.toBase58() === quote.reference,
    );
    const carriesReference =
        referenceIndex >= 0 &&
        message.compiledInstructions.some((ix) =>
            ix.accountKeyIndexes.includes(referenceIndex),
        );
    const signature = signatureOf(transaction.signatures[0]);
    if (
        message.version !== 0 ||
        message.recentBlockhash !== quote.blockhash ||
        !carriesReference ||
        !signedBy(keys[0], message.serialize(), transaction.signatures[0])
    ) {
        return invalid();
    }
    return { payer: keys[0].toBase58(), signature };
};

/**
 * The signed transaction must be the one quoted: same blockhash, carrying the quote
 * reference, paid by the wallet the quote was built for (no relaying others' transactions).
 */
export const parseSigned = (
    raw: Buffer,
    quote: QuoteBinding,
    network: Network,
): SignedPayment => {
    const signed =
        network === Network.MAINNET
            ? parseV0(raw, quote)
            : parseLegacy(raw, quote);
    return signed.payer === quote.owner ? signed : invalid();
};
