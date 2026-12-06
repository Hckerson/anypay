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
