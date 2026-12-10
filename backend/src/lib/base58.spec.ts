import { Keypair, PublicKey } from '@solana/web3.js';
import { decodeBase58, encodeBase58 } from './base58';

describe('encodeBase58', () => {
    it('matches the published Bitcoin test vector', () => {
        expect(encodeBase58(Buffer.from('Hello World!'))).toBe(
            '2NEpo7TZRRrLZSi2U',
        );
    });

    it('agrees with web3.js on random 32-byte keys', () => {
        for (let i = 0; i < 50; i++) {
            const key = Keypair.generate().publicKey;
            expect(encodeBase58(key.toBytes())).toBe(key.toBase58());
        }
    });

    it('writes leading zero bytes as 1s', () => {
        expect(encodeBase58(new PublicKey(0).toBytes())).toBe(
            '11111111111111111111111111111111',
        );
        expect(encodeBase58(Uint8Array.from([0, 0, 1]))).toBe('112');
        expect(encodeBase58(new Uint8Array(0))).toBe('');
    });
});

describe('decodeBase58', () => {
    it('round-trips with encodeBase58, leading zeros included', () => {
        for (const bytes of [
            Keypair.generate().secretKey,
            Uint8Array.from([0, 0, 1]),
            new Uint8Array(32),
            new Uint8Array(0),
        ]) {
            expect(decodeBase58(encodeBase58(bytes))).toEqual(bytes);
        }
    });

    it('rejects characters outside the alphabet', () => {
        expect(() => decodeBase58('0OIl')).toThrow(RangeError);
    });
});
