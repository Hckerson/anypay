import { getAssociatedTokenAddressSync } from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';

/** A base58 address from the request; anything else is VALIDATION. */
export const publicKeyOf = (address: string): PublicKey => {
    try {
        return new PublicKey(address);
    } catch (error) {
        throw new PayError(PayErrorCode.VALIDATION, { cause: error });
    }
};

/** The wallet's associated token account for `mint`; an off-curve wallet is VALIDATION. */
export const ataOf = (mint: PublicKey, wallet: PublicKey): PublicKey => {
    try {
        return getAssociatedTokenAddressSync(mint, wallet);
    } catch (error) {
        throw new PayError(PayErrorCode.VALIDATION, { cause: error });
    }
};
