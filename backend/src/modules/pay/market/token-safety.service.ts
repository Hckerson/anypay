import { Inject, Injectable } from '@nestjs/common';
import { NATIVE_MINT } from '@solana/spl-token';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    type SafetyAssessment,
    assessSafety,
    settlementAssetSafety,
} from '../../../lib/safety';
import {
    MARKET_DATA_SERVICE,
    type MarketDataService,
    type TokenInfo,
    type TokenMarket,
} from './market.port';

/** Settlement assets on either network: never risk-flagged (`SETTLEMENT_ASSET_SAFETY`). */
const SETTLEMENT_MINTS = new Set<string>([
    NATIVE_MINT.toBase58(),
    ...Object.values(USDC_MINT),
]);

export interface TokenSafety extends SafetyAssessment {
    info: TokenInfo | null;
}

/** The safety badge for a mint: CoinGecko token info + live market signals through `lib/safety`. */
@Injectable()
export class TokenSafetyService {
    constructor(
        @Inject(MARKET_DATA_SERVICE) private readonly market: MarketDataService,
    ) {}

    isSettlementAsset(mint: string): boolean {
        return SETTLEMENT_MINTS.has(mint);
    }

    /**
     * `known` passes market data the caller already holds (a wallet scan), saving a call.
     * Token info failing (outage, rate limit) is "Can't check", never SAFE.
     */
    async assess(
        mint: string,
        known?: TokenMarket | null,
    ): Promise<TokenSafety> {
        if (this.isSettlementAsset(mint)) {
            return { ...settlementAssetSafety(), info: null };
        }
        const [info, market] = await Promise.all([
            this.market.tokenInfo(mint).catch(() => null),
            known !== undefined
                ? Promise.resolve(known)
                : this.market
                      .tokenMarkets([mint])
                      .then((m) => m[mint] ?? null)
                      .catch(() => null),
        ]);
        return { ...assessSafety(info, market), info };
    }
}
