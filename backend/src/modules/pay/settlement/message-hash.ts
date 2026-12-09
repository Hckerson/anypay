import { createHash } from 'node:crypto';
import { Transaction, VersionedTransaction } from '@solana/web3.js';
import { MESSAGE_HASH_ALGORITHM } from '../../../common/enums/solana';

/**
 * Hex hash of the exact message bytes a sponsored transaction's signers sign. Stored on the
 * quote; the relayer co-signs only a transaction whose message hashes to the same value.
 */
export const messageHash = (
    transaction: Transaction | VersionedTransaction,
): string =>
    createHash(MESSAGE_HASH_ALGORITHM)
        .update(
            transaction instanceof VersionedTransaction
                ? transaction.message.serialize()
                : transaction.serializeMessage(),
        )
        .digest('hex');
