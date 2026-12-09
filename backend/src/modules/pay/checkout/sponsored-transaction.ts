import { PublicKey, Transaction, VersionedTransaction } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { Network } from '../../../../generated/prisma/enums';
import { signedBy } from '../../../lib/ed25519';
import { messageHash } from '../settlement/message-hash';

export interface SponsoredQuote {
    owner: string;
    messageHash: string;
}

const invalid = (): never => {
    throw new PayError(PayErrorCode.VALIDATION);
};

const decode = (
    raw: Buffer,
    network: Network,
): Transaction | VersionedTransaction => {
    try {
        return network === Network.MAINNET
            ? VersionedTransaction.deserialize(raw)
            : Transaction.from(raw);
    } catch {
        return invalid();
    }
};

/** The fee payer and whether the owner validly signed, read from either transaction version. */
const signers = (
    transaction: Transaction | VersionedTransaction,
    owner: PublicKey,
) => {
    if (transaction instanceof VersionedTransaction) {
        const { message } = transaction;
        const at = message.staticAccountKeys.findIndex((k) => k.equals(owner));
        const ownerSigned =
            at > 0 &&
            at < message.header.numRequiredSignatures &&
            signedBy(owner, message.serialize(), transaction.signatures[at]);
        return { feePayer: message.staticAccountKeys[0], ownerSigned };
    }
    const entry = transaction.signatures.find((s) => s.publicKey.equals(owner));
    const ownerSigned =
        entry?.signature != null &&
        signedBy(owner, transaction.serializeMessage(), entry.signature);
    return { feePayer: transaction.feePayer, ownerSigned };
};

/**
 * A sponsored payment as the buyer returns it: exactly the message we quoted (same hash, so
 * the same blockhash, reference, amounts and reimbursement), the relayer as fee payer, and a
 * valid signature from the token owner. The relayer's slot is still empty; it co-signs next.
 */
export const parseSponsored = (
    raw: Buffer,
    quote: SponsoredQuote,
    network: Network,
    relayer: PublicKey,
): Transaction | VersionedTransaction => {
    const transaction = decode(raw, network);
    if (
        network === Network.MAINNET &&
        (transaction as VersionedTransaction).message.version !== 0
    ) {
        return invalid();
    }
    const { feePayer, ownerSigned } = signers(
        transaction,
        new PublicKey(quote.owner),
    );
    if (
        messageHash(transaction) !== quote.messageHash ||
        !feePayer?.equals(relayer) ||
        !ownerSigned
    ) {
        return invalid();
    }
    return transaction;
};
