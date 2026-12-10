import { INVALID_BASE58 } from '../common/enums/sponsor';

const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const BASE = 58n;

/** Bitcoin-alphabet base58, as Solana writes keys and signatures. */
export const encodeBase58 = (bytes: Uint8Array): string => {
    let value = bytes.reduce((n, byte) => (n << 8n) | BigInt(byte), 0n);
    let encoded = '';
    while (value > 0n) {
        encoded = ALPHABET[Number(value % BASE)] + encoded;
        value /= BASE;
    }
    // Each leading zero byte is written as the first alphabet character.
    const zeros = bytes.findIndex((byte) => byte !== 0);
    return ALPHABET[0].repeat(zeros === -1 ? bytes.length : zeros) + encoded;
};

/** Inverse of encodeBase58; a character outside the alphabet is a RangeError. */
export const decodeBase58 = (text: string): Uint8Array => {
    let value = 0n;
    for (const char of text) {
        const digit = ALPHABET.indexOf(char);
        if (digit === -1) throw new RangeError(INVALID_BASE58);
        value = value * BASE + BigInt(digit);
    }
    const bytes: number[] = [];
    for (; value > 0n; value >>= 8n) bytes.unshift(Number(value & 0xffn));
    const zeros = text.length - text.replace(/^1+/, '').length;
    return Uint8Array.from([...new Array<number>(zeros).fill(0), ...bytes]);
};
