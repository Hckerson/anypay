import { Keypair } from '@solana/web3.js';
import { INVALID_SECRET_KEY, SECRET_KEY_BYTES } from '../common/enums/sponsor';
import { decodeBase58 } from './base58';

const isByte = (n: unknown): n is number =>
    Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 255;

const bytesOf = (text: string): Uint8Array => {
    if (!text.startsWith('[')) return decodeBase58(text);
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed) || !parsed.every(isByte)) {
        throw new RangeError(INVALID_SECRET_KEY);
    }
    return Uint8Array.from(parsed);
};

/**
 * A Solana secret key as base58 (a wallet export) or a JSON array of 64 bytes (a
 * solana-keygen file). Anything else, including a key whose public half doesn't match,
 * is a RangeError whose message never quotes the input.
 */
export const parseSecretKey = (text: string): Keypair => {
    try {
        const bytes = bytesOf(text.trim());
        if (bytes.length !== SECRET_KEY_BYTES) throw new RangeError();
        return Keypair.fromSecretKey(bytes);
    } catch {
        throw new RangeError(INVALID_SECRET_KEY);
    }
};

export const isSecretKey = (text: string): boolean => {
    try {
        parseSecretKey(text);
        return true;
    } catch {
        return false;
    }
};
