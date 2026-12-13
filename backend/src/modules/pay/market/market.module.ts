import { Module } from '@nestjs/common';
import { CoinGeckoClient } from './coingecko.client';
import { FxController } from './fx.controller';
import { FxService } from './fx.service';
import { MARKET_DATA_SERVICE, MARKET_SERVICE } from './market.port';
import { CoinGeckoMarketService } from './market.service';
import { TokenHistoryService } from './token-history.service';
import { TokenSafetyService } from './token-safety.service';

/** The only module that calls CoinGecko. Others inject MARKET_SERVICE or MARKET_DATA_SERVICE. */
@Module({
    controllers: [FxController],
    providers: [
        CoinGeckoClient,
        CoinGeckoMarketService,
        FxService,
        TokenSafetyService,
        TokenHistoryService,
        { provide: MARKET_SERVICE, useExisting: CoinGeckoMarketService },
        {
            provide: MARKET_DATA_SERVICE,
            useExisting: CoinGeckoMarketService,
        },
    ],
    exports: [
        MARKET_SERVICE,
        MARKET_DATA_SERVICE,
        CoinGeckoMarketService,
        TokenSafetyService,
        TokenHistoryService,
    ],
})
export class MarketModule {}
