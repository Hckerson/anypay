import { Injectable } from '@nestjs/common';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { PAYABLE_INTENT_STATUSES } from '../../../common/enums/checkout';
import {
    ExcludedReason,
    MARKET_DATA_SOURCE,
    SCAN_DETAIL_LIMIT,
} from '../../../common/enums/market';
import { byValueDesc, rankOptions, suggestedIndex } from '../../../lib/ranking';
import { Network } from '../../../../generated/prisma/enums';
import { toPublicKey } from '../checkout/quote-inputs';
import { TokenSafetyService } from '../market/token-safety.service';
import { HoldingsService } from './holdings.service';
import { TokenCostService } from './token-cost.service';
import {
    type Candidate,
    isPriced,
    toCandidate,
    toExcludedDto,
    toOptionDto,
} from './token-option';
import { ExcludedTokenDto, ScanRequestDto, ScanResponseDto } from './dto';

/**
 * Checkout scan (IC-07): which of the buyer's tokens can pay what's still owed, how safe each
 * is, and what each really costs. The top SCAN_DETAIL_LIMIT by value (those that cover first)
 * get a safety check and a routed cost now; the rest resolve on expand via /tokens/{mint}/*.
 */
@Injectable()
export class ScanService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly holdings: HoldingsService,
        private readonly safety: TokenSafetyService,
        private readonly costs: TokenCostService,
    ) {}

    async scan(
        intentId: string,
        dto: ScanRequestDto,
    ): Promise<ScanResponseDto> {
        const intent = await this.invoiceRepo.findUnique({
            where: { id: intentId },
            select: {
                network: true,
                status: true,
                usdcTargetMinor: true,
                usdcReceivedMinor: true,
            },
        });
        if (!intent) throw new PayError(PayErrorCode.NOT_FOUND);
        const remaining = intent.usdcTargetMinor - intent.usdcReceivedMinor;
        if (
            !PAYABLE_INTENT_STATUSES.includes(intent.status) ||
            remaining <= 0n
        ) {
            throw new PayError(PayErrorCode.INVOICE_NOT_PAYABLE);
        }
        const owner = toPublicKey(dto.owner);
        const held = await this.holdings.of(owner, intent.network);

        const excluded: ExcludedTokenDto[] = held
            .filter((h) => !isPriced(h))
            .map((h) => toExcludedDto(h, ExcludedReason.NO_PRICE));
        let candidates = held
            .filter(isPriced)
            .map((h) => toCandidate(h, remaining));

        const detailed = [
            ...byValueDesc(candidates.filter((c) => c.covers)),
            ...byValueDesc(candidates.filter((c) => !c.covers)),
        ].slice(0, SCAN_DETAIL_LIMIT);
        const unroutable = new Set<Candidate>();
        await Promise.all(
            detailed.map((c) =>
                this.detail(
                    c,
                    intent.network,
                    owner.toBase58(),
                    remaining,
                    unroutable,
                ),
            ),
        );
        if (unroutable.size > 0) {
            excluded.push(
                ...[...unroutable].map((c) =>
                    toExcludedDto(c.holding, ExcludedReason.NO_ROUTE),
                ),
            );
            candidates = candidates.filter((c) => !unroutable.has(c));
        }

        const ranked = rankOptions(candidates);
        return {
            network: intent.network,
            remainingUsdcMinor: remaining.toString(),
            options: ranked.map(toOptionDto),
            excluded,
            suggestedIndex: suggestedIndex(ranked),
            scannedAt: new Date(),
            source: MARKET_DATA_SOURCE,
        };
    }

    /** Safety for every detailed token; routed cost only for those that cover the bill. */
    private async detail(
        c: Candidate,
        network: Network,
        owner: string,
        remaining: bigint,
        unroutable: Set<Candidate>,
    ): Promise<void> {
        const { holding } = c;
        const [safety, cost] = await Promise.allSettled([
            this.safety.assess(holding.mint, holding.market),
            c.covers
                ? this.costs.cost({
                      network,
                      mint: holding.mint,
                      owner,
                      decimals: holding.decimals,
                      priceUsdScaled: holding.market.priceUsdScaled,
                      remainingUsdcMinor: remaining,
                  })
                : Promise.resolve(null),
        ]);
        if (safety.status === 'fulfilled') {
            c.safety = safety.value.level;
            c.reasons = safety.value.reasons;
            c.logoUrl = safety.value.info?.imageUrl ?? null;
        }
        if (cost.status === 'fulfilled') {
            c.premiumBps = cost.value?.premiumBps ?? null;
        } else if (this.costs.isUnroutable(cost.reason)) {
            unroutable.add(c);
        }
    }
}
