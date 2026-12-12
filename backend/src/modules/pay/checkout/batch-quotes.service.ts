import { Injectable } from '@nestjs/common';
import { PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { Network } from '../../../../generated/prisma/enums';
import type { Sponsor } from '../settlement/sponsorship';
import { BatchFundingService } from './batch-funding.service';
import { DevnetQuotesService } from './devnet-quotes.service';
import { MainnetQuotesService } from './mainnet-quotes.service';
import { type PreparedQuote, toPublicKey } from './quote-inputs';
import { QuotesService } from './quotes.service';
import { CreateQuoteBatchDto, QuoteBatchResponseDto } from './dto';

/** Books each leg with the rent the batch attributes to it rather than its own. */
const withRents = (
    prepared: PreparedQuote<unknown>[],
    rents: bigint[],
): PreparedQuote<unknown>[] =>
    prepared.map((p, i) => ({
        ...p,
        book: (intentId: string) => p.book(intentId, rents[i]),
    }));

interface Leg {
    mint: PublicKey;
    outUsdcMinor: bigint;
    /** Sponsored legs 1..n are told leg 0 already repays the shared USDC account rent. */
    sponsor?: Sponsor;
}

/**
 * A dust plan's legs (B3): one quote and one transaction per leg, built in parallel (D3),
 * checked together, and only then booked. Each is submitted to /payments on its own, so
 * paying some of them leaves the invoice PARTIAL.
 */
@Injectable()
export class BatchQuotesService {
    constructor(
        private readonly quotes: QuotesService,
        private readonly mainnet: MainnetQuotesService,
        private readonly devnet: DevnetQuotesService,
        private readonly batchFunding: BatchFundingService,
    ) {}

    async create(
        intentId: string,
        dto: CreateQuoteBatchDto,
    ): Promise<QuoteBatchResponseDto> {
        const intent = await this.quotes.payable(intentId);
        const owner = toPublicKey(dto.owner);
        const legs: Leg[] = dto.legs.map((leg) => ({
            mint: toPublicKey(leg.mint),
            outUsdcMinor: BigInt(leg.outUsdcMinor),
        }));
        const total = legs.reduce((sum, leg) => sum + leg.outUsdcMinor, 0n);
        if (
            new Set(dto.legs.map((leg) => leg.mint)).size !== legs.length ||
            total > intent.remaining
        ) {
            throw new PayError(PayErrorCode.VALIDATION);
        }
        // Refused up front when the wallet's hourly cap can't cover every leg.
        const sponsor = dto.sponsored
            ? await this.quotes.sponsorFor(intent.network, owner, legs.length)
            : undefined;
        // Leg 0 alone repays the shared USDC accounts it creates; it is submitted first.
        legs.forEach((leg, i) => {
            leg.sponsor =
                sponsor &&
                (i === 0 ? sponsor : { ...sponsor, sharedRentCovered: true });
        });
        const prepared =
            intent.network === Network.MAINNET
                ? await this.mainnetLegs(
                      intent.destination,
                      owner,
                      legs,
                      sponsor,
                  )
                : await this.devnetLegs(
                      intent.destination,
                      owner,
                      legs,
                      sponsor,
                  );
        // Nothing is booked until every leg is built and checked.
        return {
            quotes: await Promise.all(prepared.map((p) => p.book(intentId))),
        };
    }

    private async mainnetLegs(
        destination: string,
        owner: PublicKey,
        legs: Leg[],
        sponsor: Sponsor | undefined,
    ): Promise<PreparedQuote<unknown>[]> {
        const prepared = await Promise.all(
            legs.map((leg) =>
                // exactShare: an ExactIn surplus stays with the buyer, so no leg is ever a DUPLICATE.
                this.mainnet.prepare(
                    destination,
                    owner,
                    leg.mint,
                    leg.outUsdcMinor,
                    leg.sponsor,
                    true,
                ),
            ),
        );
        // Each leg was checked alone; unsponsored legs also share the buyer's SOL.
        if (!sponsor && prepared.length > 1) {
            const rents = await this.batchFunding.assertMainnetBatchFundable(
                owner,
                prepared.map((p) => ({ mint: p.mint, payment: p.needs })),
            );
            return withRents(prepared, rents);
        }
        return prepared;
    }

    private async devnetLegs(
        destination: string,
        owner: PublicKey,
        legs: Leg[],
        sponsor: Sponsor | undefined,
    ): Promise<PreparedQuote<unknown>[]> {
        const prepared = await Promise.all(
            legs.map((leg) =>
                this.devnet.prepare(
                    destination,
                    owner,
                    leg.mint,
                    leg.outUsdcMinor,
                    leg.sponsor,
                ),
            ),
        );
        if (!sponsor && prepared.length > 1) {
            const rents = await this.batchFunding.assertDevnetBatchFundable(
                owner,
                new PublicKey(destination),
                prepared.map((p) => ({
                    mint: p.mint,
                    amount: p.needs.inBaseUnits,
                })),
            );
            return withRents(prepared, rents);
        }
        return prepared;
    }
}
