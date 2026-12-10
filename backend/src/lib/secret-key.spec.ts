import { Keypair } from '@solana/web3.js';
import { INVALID_SECRET_KEY } from '../common/enums/sponsor';
import { encodeBase58 } from './base58';
import { isSecretKey, parseSecretKey } from './secret-key';

describe('parseSecretKey', () => {
    const keypair = Keypair.generate();

    it('reads a base58 export', () => {
        expect(
            parseSecretKey(encodeBase58(keypair.secretKey)).publicKey,
        ).toEqual(keypair.publicKey);
    });

    it('reads a solana-keygen JSON array, surrounding space ignored', () => {
        const json = ` ${JSON.stringify([...keypair.secretKey])}\n`;
        expect(parseSecretKey(json).publicKey).toEqual(keypair.publicKey);
    });

    it.each([
        ['a 32-byte seed', encodeBase58(keypair.secretKey.slice(0, 32))],
        [
            'a value outside a byte',
            JSON.stringify([...Array.from({ length: 63 }, () => 1), 256]),
        ],
        ['malformed JSON', '[1, 2'],
        ['non-base58 text', 'not-a-key-0OIl'],
        [
            'a key whose public half does not match',
            encodeBase58(
                Uint8Array.from([
                    ...keypair.secretKey.slice(0, 32),
                    ...Keypair.generate().publicKey.toBytes(),
                ]),
            ),
        ],
    ])('rejects %s without quoting it', (_, text) => {
        expect(() => parseSecretKey(text)).toThrow(
            new RangeError(INVALID_SECRET_KEY),
        );
        expect(isSecretKey(text)).toBe(false);
    });
});
