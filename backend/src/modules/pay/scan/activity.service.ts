import { Inject, Injectable } from '@nestjs/common';
import { CacheService } from '../../../common/cache/cache.service';
import {
    ACTIVITY_CACHE_TTL_SECONDS,
    ACTIVITY_LIMIT,
    ACTIVITY_SOURCE,
} from '../../../common/enums/market';
import { valueUsdMicro } from '../../../lib/valuation';
import { toPublicKey } from '../checkout/quote-inputs';
import { MarketCache, marketKey } from '../market/market-cache';
import {
    MARKET_DATA_SERVICE,
    type MarketDataService,
    type TokenMarket,
} from '../market/market.port';
import { MainnetConnection } from '../settlement/mainnet-connection';
import { changesOf, kindOf, magnitude } from './activity.mappers';
import {
    ActivityItemDto,
    ActivityRequestDto,
    WalletActivityResponseDto,
} from './dto';

type CachedItem = Omit<ActivityItemDto, 'blockTime' | 'valueUsdMicro'> & {
    blockTime: number | null;
};

/**
 * A wallet's most recent mainnet transactions (getSignaturesForAddress, then the parsed
 * transactions), each reduced to the wallet's own balance changes. Read-only.
 */
@Injectable()
export class WalletActivityService {
    private readonly store: MarketCache;

    constructor(
        private readonly mainnet: MainnetConnection,
        @Inject(MARKET_DATA_SERVICE) private readonly market: MarketDataService,
        cache: CacheService,
    ) {
        this.store = new MarketCache(cache);
    }

    async recent(dto: ActivityRequestDto): Promise<WalletActivityResponseDto> {
        const owner = toPublicKey(dto.address);
        const address = owner.toBase58();
        const rows = await this.store.cached<CachedItem[]>(
            marketKey('activity', address),
            ACTIVITY_CACHE_TTL_SECONDS,
            () => this.read(owner),
        );
        const markets = await this.marketsOf(rows);
        return {
            address,
            items: rows.map((row) => ({
                ...row,
                blockTime:
                    row.blockTime === null
                        ? null
                        : new Date(row.blockTime * 1000),
                valueUsdMicro: this.valueOf(row, markets),
            })),
            fetchedAt: new Date(),
            source: ACTIVITY_SOURCE,
        };
    }

    private async read(
        owner: ReturnType<typeof toPublicKey>,
    ): Promise<CachedItem[]> {
        const address = owner.toBase58();
        const signatures = await this.mainnet.run((c) =>
            c.getSignaturesForAddress(owner, { limit: ACTIVITY_LIMIT }),
        );
        if (signatures.length === 0) return [];
        const txs = await this.mainnet.run((c) =>
            c.getParsedTransactions(
                signatures.map((s) => s.signature),
                { maxSupportedTransactionVersion: 0 },
            ),
        );
        return signatures.map((sig, i) => {
            const tx = txs[i];
            const changes = tx ? changesOf(tx, address) : [];
            return {
                signature: sig.signature,
                blockTime: sig.blockTime ?? null,
                failed: sig.err !== null,
                kind: kindOf(changes),
                changes: changes.map((c) => ({
                    mint: c.mint,
                    deltaBaseUnits: c.delta.toString(),
                    decimals: c.decimals,
                })),
            };
        });
    }

    private async marketsOf(
        rows: CachedItem[],
    ): Promise<Record<string, TokenMarket | null>> {
        const mints = rows.flatMap((r) =>
            r.changes.slice(0, 1).map((c) => c.mint),
        );
        if (mints.length === 0) return {};
        try {
            return await this.market.tokenMarkets(mints);
        } catch {
            return {};
        }
    }

    private valueOf(
        row: CachedItem,
        markets: Record<string, TokenMarket | null>,
    ): string | null {
        const lead = row.changes[0];
        const market = lead ? markets[lead.mint] : null;
        if (!lead || !market) return null;
        return valueUsdMicro(
            magnitude(BigInt(lead.deltaBaseUnits)),
            market.priceUsdScaled,
            lead.decimals,
        ).toString();
    }
}
