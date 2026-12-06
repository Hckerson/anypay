import {
    ExtensionType,
    type Mint,
    getAccountLen,
    getAccountTypeOfMintType,
    getExtensionTypes,
} from '@solana/spl-token';

/**
 * Bytes of a Token-2022 ATA for `mint`: the account side of each mint extension,
 * plus ImmutableOwner, which the ATA program always adds. Mint-only extensions map to
 * Uninitialized and take no account space.
 */
export const token2022AtaSpace = (mint: Pick<Mint, 'tlvData'>): number =>
    getAccountLen([
        ...getExtensionTypes(mint.tlvData)
            .map(getAccountTypeOfMintType)
            .filter((type) => type !== ExtensionType.Uninitialized),
        ExtensionType.ImmutableOwner,
    ]);
