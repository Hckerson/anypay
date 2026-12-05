// Draft seam owned by cage4d; agreed with Emmanuel. Implementation lives in market.service.ts (cage4d).
import type { FiatCurrency } from '../../../../generated/prisma/enums';

export const MARKET_SERVICE = Symbol('MARKET_SERVICE');

export interface MarketService {
    /** Fiat units per 1 USDC for each currency, scaled by 10^FX_RATE_SCALE. */
    fxRates(): Promise<Record<FiatCurrency, bigint>>;

    /** USD per whole token for each mint, scaled by 10^PRICE_USD_SCALE; null means it can't be priced. */
    tokenPrices(mints: string[]): Promise<Record<string, bigint | null>>;
}
