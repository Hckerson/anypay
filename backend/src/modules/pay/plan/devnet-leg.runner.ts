import { Injectable } from '@nestjs/common';
import { PublicKey } from '@solana/web3.js';
import type { PayErrorCode } from '../../../common/enums/pay';
import { PayError } from '../../../common/errors/pay.error';
import { BatchFundingService } from '../checkout/batch-funding.service';
import { DevnetQuotesService } from '../checkout/devnet-quotes.service';
import type { Sponsor } from '../settlement/sponsorship';
import type { DevnetLeg } from './devnet-pick';
import type { LegResult } from './plan-leg.runner';

/** A PayError's code; anything else is rethrown. */
const codeOf = (error: unknown): PayErrorCode => {
    if (!(error instanceof PayError)) throw error;
    return error.code;
};

/**
 * A devnet plan's legs, prepared exactly as the devnet batch prepares them (built and
 * funding-checked, never booked); unsponsored pairs also pass the batch's joint check.
 */
@Injectable()
export class DevnetLegRunner {
    constructor(
        private readonly devnet: DevnetQuotesService,
        private readonly batchFunding: BatchFundingService,
    ) {}

    async run(
        owner: PublicKey,
        vendor: PublicKey,
        legs: readonly DevnetLeg[],
        sponsor: Sponsor | undefined,
    ): Promise<LegResult[]> {
        const results = await Promise.all(
            legs.map((leg) => this.prepare(owner, vendor, leg, sponsor)),
        );
        if (sponsor || results.length < 2 || results.some((r) => r.failure)) {
            return results;
        }
        // Each leg was checked alone; together they share the wallet's SOL.
        const joint = await this.batchFunding
            .assertDevnetBatchFundable(
                owner,
                vendor,
                results.map((r) => ({
                    mint: new PublicKey(r.mint),
                    amount: r.inBaseUnits ?? 0n,
                })),
            )
            .then(() => null, codeOf);
        return results.map((r) => ({ ...r, failure: joint }));
    }

    private async prepare(
        owner: PublicKey,
        vendor: PublicKey,
        { mint, outUsdcMinor }: DevnetLeg,
        sponsor: Sponsor | undefined,
    ): Promise<LegResult> {
        const result: LegResult = {
            mint,
            outUsdcMinor,
            inBaseUnits: null,
            reimbursementUsdcMinor: null,
            failure: null,
        };
        try {
            const { needs } = await this.devnet.prepare(
                vendor.toBase58(),
                owner,
                new PublicKey(mint),
                outUsdcMinor,
                sponsor,
            );
            result.inBaseUnits = needs.inBaseUnits;
            result.reimbursementUsdcMinor = needs.reimbursementUsdcMinor;
        } catch (error) {
            result.failure = codeOf(error);
        }
        return result;
    }
}
