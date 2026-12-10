import { createPublicKey, verify } from 'node:crypto';
import type { PublicKey } from '@solana/web3.js';
import { ED25519_SPKI_PREFIX } from '../common/enums/solana';

/** Whether `signature` is `key`'s Ed25519 signature over `message` (node:crypto, no extra dependency). */
export const signedBy = (
    key: PublicKey,
    message: Uint8Array,
    signature: Uint8Array,
): boolean =>
    verify(
        null,
        message,
        createPublicKey({
            key: Buffer.concat([ED25519_SPKI_PREFIX, key.toBytes()]),
            format: 'der',
            type: 'spki',
        }),
        signature,
    );
