import { Inject, Injectable } from '@nestjs/common';
import {
    ExcludedReason,
    MARKET_DATA_SOURCE,
    SCAN_DETAIL_LIMIT,
} from '../../../common/enums/market';
import { byValueDesc } from '../../../lib/ranking';
import { toPublicKey } from '../checkout/quote-inputs';
import {
    MARKET_DATA_SERVICE,
    type MarketDataService,
} from '../market/market.port';
import { TokenSafetyService } from '../market/token-safety.service';
import {
    isPriced,
    toCandidate,
    toExcludedDto,
    toOptionDto,
} from './token-option';
import { PreviewRequestDto, PreviewResponseDto } from './dto';

/**
 * Read-only mainnet preview (IC-15): any address's real long tail, priced and badged by
 * CoinGecko, so judges on devnet can still see the data at work. Nothing is signed.
 */
@Injectable()
export class PreviewService {
    constructor(
        @Inject(MARKET_DATA_SERVICE) private readonly market: MarketDataService,
        private readonly safety: TokenSafetyService,
    ) {}

    async scan(dto: PreviewRequestDto): Promise<PreviewResponseDto> {
        const address = toPublicKey(dto.address).toBase58();
        const held = await this.market.walletBalances(address);
        const tokens = byValueDesc(
            held.filter(isPriced).map((h) => toCandidate(h, null)),
        );

        await Promise.all(
            tokens.slice(0, SCAN_DETAIL_LIMIT).map(async (c) => {
                const safety = await this.safety.assess(
                    c.holding.mint,
                    c.holding.market,
                );
                c.safety = safety.level;
                c.reasons = safety.reasons;
                c.logoUrl = safety.info?.imageUrl ?? null;
            }),
        );
        return {
            address,
            tokens: tokens.map(toOptionDto),
            excluded: held
                .filter((h) => !isPriced(h))
                .map((h) => toExcludedDto(h, ExcludedReason.NO_PRICE)),
            totalValueUsdMicro: tokens
                .reduce((sum, c) => sum + c.valueUsdMicro, 0n)
                .toString(),
            scannedAt: new Date(),
            source: MARKET_DATA_SOURCE,
        };
    }
}
