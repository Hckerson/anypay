import { ExtensionType } from '@solana/spl-token';
import { token2022AtaSpace } from './token-account';

const TYPE_AND_LENGTH_BYTES = 4;

/** Mint TLV bytes holding one entry of each `[type, dataLength]`. */
const tlv = (...entries: [ExtensionType, number][]): Buffer =>
    Buffer.concat(
        entries.map(([type, length]) => {
            const entry = Buffer.alloc(TYPE_AND_LENGTH_BYTES + length);
            entry.writeUInt16LE(type, 0);
            entry.writeUInt16LE(length, 2);
            return entry;
        }),
    );

describe('token2022AtaSpace', () => {
    it.each<[string, Buffer, number]>([
        ['a bare Token-2022 mint (ImmutableOwner only)', tlv(), 170],
        [
            'a TransferFee mint',
            tlv([ExtensionType.TransferFeeConfig, 108]),
            182,
        ],
        [
            'a mint-only extension (MetadataPointer)',
            tlv([ExtensionType.MetadataPointer, 64]),
            170,
        ],
        [
            'TransferFee beside a mint-only extension',
            tlv(
                [ExtensionType.MetadataPointer, 64],
                [ExtensionType.TransferFeeConfig, 108],
            ),
            182,
        ],
    ])('%s → %i bytes', (_, tlvData, bytes) => {
        expect(token2022AtaSpace({ tlvData })).toBe(bytes);
    });
});
