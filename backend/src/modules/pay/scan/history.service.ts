import { Inject, Injectable } from '@nestjs/common';
import { PRICE_USD_SCALE } from '../../../common/enums/money';
import {
    MARKET_DATA_SOURCE,
    type HistoryRange,
} from '../../../common/enums/market';
import { toPublicKey } from '../checkout/quote-inputs';
import {
    MARKET_DATA_SERVICE,
    type MarketDataService,
} from '../market/market.port';
import { TokenHistoryService } from '../market/token-history.service';
import { TokenHistoryResponseDto } from './dto';

/** Price history for one mint, with its live price and 24 h move for the ticker. */
@Injectable()
export class HistoryService {
    constructor(
        private readonly history: TokenHistoryService,
        @Inject(MARKET_DATA_SERVICE) private readonly market: MarketDataService,
    ) {}

    async historyOf(
        mintInput: string,
        range: HistoryRange,
    ): Promise<TokenHistoryResponseDto> {
        const mint = toPublicKey(mintInput).toBase58();
        const [candles, markets] = await Promise.all([
            this.history.candles(mint, range),
            this.market.tokenMarkets([mint]),
        ]);
        const market = markets[mint] ?? null;
        return {
            mint,
            range,
            candles: candles.map((c) => ({
                t: c.t,
                open: c.o.toString(),
                high: c.h.toString(),
                low: c.l.toString(),
                close: c.c.toString(),
                volumeUsdMicro: c.v.toString(),
            })),
            priceUsdScaled: market?.priceUsdScaled.toString() ?? null,
            change24hBps: market?.change24hBps ?? null,
            priceScale: PRICE_USD_SCALE,
            fetchedAt: new Date(),
            source: MARKET_DATA_SOURCE,
        };
    }
}
