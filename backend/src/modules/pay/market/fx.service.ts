import { Inject, Injectable } from '@nestjs/common';
import { FiatCurrency } from '../../../../generated/prisma/enums';
import {
    FIAT_DECIMALS,
    FX_RATE_SCALE,
    INVOICE_MAX_MINOR,
    INVOICE_MIN_MINOR,
} from '../../../common/enums/money';
import { MARKET_DATA_SOURCE } from '../../../common/enums/market';
import { MARKET_SERVICE, type MarketService } from './market.port';
import { FxResponseDto } from './dto';

@Injectable()
export class FxService {
    constructor(
        @Inject(MARKET_SERVICE) private readonly market: MarketService,
    ) {}

    /** Live fiat-per-USDC table with each currency's invoice limits (IC-01). */
    async table(): Promise<FxResponseDto> {
        const rates = await this.market.fxRates();
        return {
            rates: Object.values(FiatCurrency).map((currency) => ({
                currency,
                fxRateScaled: rates[currency].toString(),
                decimals: FIAT_DECIMALS[currency],
                minMinor: INVOICE_MIN_MINOR[currency].toString(),
                maxMinor: INVOICE_MAX_MINOR[currency].toString(),
            })),
            scale: FX_RATE_SCALE,
            quotedAt: new Date(),
            source: MARKET_DATA_SOURCE,
        };
    }
}
