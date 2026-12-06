import { PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import type { MarketService } from '../market/market.port';

/** A wallet or mint from the request; anything that isn't a public key is VALIDATION. */
export const toPublicKey = (value: string): PublicKey => {
    try {
        return new PublicKey(value);
    } catch {
        throw new PayError(PayErrorCode.VALIDATION);
    }
};

/** Live USD price of one mint (scaled), or PRICE_UNAVAILABLE. */
export const usdPrice = async (
    market: MarketService,
    mint: string,
): Promise<bigint> => {
    const prices = await market.tokenPrices([mint]).catch((cause: unknown) => {
        throw new PayError(PayErrorCode.PRICE_UNAVAILABLE, { cause });
    });
    const price = prices[mint] ?? null;
    if (price === null || price <= 0n) {
        throw new PayError(PayErrorCode.PRICE_UNAVAILABLE);
    }
    return price;
};
