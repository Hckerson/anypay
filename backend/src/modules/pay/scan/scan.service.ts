import { Injectable } from '@nestjs/common';
import { PublicKey } from '@solana/web3.js';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { PAYABLE_INTENT_STATUSES } from '../../../common/enums/checkout';
import {
    ExcludedReason,
    MARKET_DATA_SOURCE,
} from '../../../common/enums/market';
import { rankOptions, suggestedIndex } from '../../../lib/ranking';
import { toPublicKey } from '../checkout/quote-inputs';
import { judge, spotInBaseUnits } from './funding-context';
import { HoldingsService } from './holdings.service';
import { ScanFundingService } from './scan-funding.service';
import { ScanDetailService, type ScanTarget } from './scan-detail.service';
import { coversSponsored } from './sponsored-option';
import {
    isPriced,
    toCandidate,
    toExcludedDto,
    toOptionDto,
} from './token-option';
import { ExcludedTokenDto, ScanRequestDto, ScanResponseDto } from './dto';

/**
 * Checkout scan (IC-07): which of the buyer's tokens can pay what's still owed, how safe each
 * is, and what each really costs. "Covers" follows lib/funding, the rules the quote enforces.
 * The top SCAN_DETAIL_LIMIT get a safety check and a routed cost now; the rest resolve on
 * expand via /tokens/{mint}/*.
 */
@Injectable()
export class ScanService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly holdings: HoldingsService,
        private readonly fundingReader: ScanFundingService,
        private readonly details: ScanDetailService,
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
                destination: true,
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
        const [held, funding] = await Promise.all([
            this.holdings.of(owner, intent.network),
            this.fundingReader.context(
                intent.network,
                owner,
                new PublicKey(intent.destination),
            ),
        ]);
        const target: ScanTarget = {
            network: intent.network,
            owner: owner.toBase58(),
            remaining,
            funding,
        };

        const excluded: ExcludedTokenDto[] = held
            .filter((h) => !isPriced(h))
            .map((h) => toExcludedDto(h, ExcludedReason.NO_PRICE));
        let candidates = held.filter(isPriced).map((h) => {
            const c = toCandidate(h, remaining);
            if (c.covers) judge(funding, c, spotInBaseUnits(h, remaining));
            return c;
        });

        const unroutable = await this.details.detailTop(candidates, target);
        // Tokens with no route, or enough of the token but no SOL for fees, are shown with a reason,
        // unless the relayer would sponsor them: then they stay payable, flagged "fee covered".
        const dropped = new Map<(typeof candidates)[number], ExcludedReason>(
            [...unroutable].map((c) => [c, ExcludedReason.NO_ROUTE]),
        );
        const { sponsor } = funding;
        for (const c of candidates.filter((x) => x.needsSol)) {
            if (dropped.has(c)) continue;
            if (
                sponsor &&
                coversSponsored(
                    funding,
                    sponsor,
                    c.holding,
                    remaining,
                    c.routedInBaseUnits,
                )
            ) {
                Object.assign(c, {
                    covers: true,
                    needsSol: false,
                    feeCovered: true,
                });
            } else {
                dropped.set(c, ExcludedReason.NEEDS_SOL_FOR_FEES);
            }
        }
        excluded.push(
            ...[...dropped].map(([c, reason]) =>
                toExcludedDto(c.holding, reason),
            ),
        );
        candidates = candidates.filter((c) => !dropped.has(c));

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
}
