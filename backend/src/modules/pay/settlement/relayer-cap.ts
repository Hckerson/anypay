import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CounterStore } from '../../../common/cache/counter-store';
import { SlidingWindow } from '../../../common/cache/sliding-window';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    DEFAULT_SPONSOR_BUDGET_LAMPORTS_PER_HOUR,
    DEFAULT_SPONSOR_CAP_PER_HOUR,
    SPONSOR_BUDGET_KEY_PREFIX,
    SPONSOR_BUDGET_LAMPORTS_PER_HOUR_ENV,
    SPONSOR_CAP_KEY_PREFIX,
    SPONSOR_CAP_PER_HOUR_ENV,
    SPONSOR_FAILURE_KEY_PREFIX,
    SPONSOR_FAILURE_LIMIT,
    SPONSOR_WINDOW_SECONDS,
    SponsorClaim,
} from '../../../common/enums/sponsor';
import { type Decided, QuoteClaims } from './quote-claims';
import type { Network } from '../../../../generated/prisma/enums';

/**
 * What the relayer may sponsor per sliding hour: per wallet a count of transactions (and
 * none after SPONSOR_FAILURE_LIMIT on-chain failures), per network a lamport budget summed
 * over every co-signed allowance, however many wallets ask. Every store failure refuses with
 * SPONSOR_UNAVAILABLE (fail closed): without the counts the relayer's spend is unbounded.
 */
@Injectable()
export class RelayerCap {
    private readonly logger = new Logger(RelayerCap.name);
    private readonly wallets: SlidingWindow;
    private readonly failures: SlidingWindow;
    private readonly spend: SlidingWindow;
    private readonly claims: QuoteClaims;

    constructor(
        counters: CounterStore,
        private readonly config: ConfigService,
    ) {
        const window = (prefix: string) =>
            new SlidingWindow(counters, prefix, SPONSOR_WINDOW_SECONDS);
        this.wallets = window(SPONSOR_CAP_KEY_PREFIX);
        this.failures = window(SPONSOR_FAILURE_KEY_PREFIX);
        this.spend = window(SPONSOR_BUDGET_KEY_PREFIX);
        this.claims = new QuoteClaims(counters);
    }

    /**
     * Quote time, without counting: refuses a blocked wallet, and unless `legs` more sponsored
     * transactions fit, so a batch is never cut off at co-sign after its first legs paid.
     */
    async assertUnder(network: Network, owner: string, legs = 1) {
        const id = `${network}:${owner}`;
        const [count, failed] = await this.guard(() =>
            Promise.all([this.wallets.read(id), this.failures.read(id)]),
        );
        if (failed >= SPONSOR_FAILURE_LIMIT || count + legs > this.limit()) {
            throw this.capped();
        }
    }

    /**
     * Co-sign time: counts this quote once (QuoteClaims: concurrent duplicates follow the first
     * submit's decision) against the wallet's cap and its allowance against the network's budget.
     */
    async claim(
        network: Network,
        owner: string,
        quoteId: string,
        allowanceLamports: bigint,
    ): Promise<void> {
        const decided = await this.guard(() =>
            this.claims.once(quoteId, () =>
                this.count(`${network}:${owner}`, network, allowanceLamports),
            ),
        );
        if (decided === SponsorClaim.CAPPED) throw this.capped();
        if (decided === SponsorClaim.UNAVAILABLE) {
            throw new PayError(PayErrorCode.SPONSOR_UNAVAILABLE);
        }
    }

    /** The verifier's hook: a sponsored payment failed on chain. Never throws; settling comes first. */
    async recordFailure(network: Network, owner: string): Promise<void> {
        try {
            await this.failures.add(`${network}:${owner}`, 1);
        } catch (error) {
            const reason = error instanceof Error ? error.name : 'unknown';
            this.logger.warn(`sponsor failure not counted (${reason})`);
        }
    }

    private async count(
        id: string,
        network: Network,
        allowance: bigint,
    ): Promise<Decided> {
        const [failed, count] = await Promise.all([
            this.failures.read(id),
            this.wallets.add(id, 1),
        ]);
        if (failed >= SPONSOR_FAILURE_LIMIT || count > this.limit()) {
            return SponsorClaim.CAPPED;
        }
        if (
            (await this.spend.add(network, Number(allowance))) > this.budget()
        ) {
            this.logger.warn(`${network} sponsor budget spent; refusing`);
            return SponsorClaim.UNAVAILABLE;
        }
        return SponsorClaim.OK;
    }

    private limit(): number {
        return (
            this.config.get<number>(SPONSOR_CAP_PER_HOUR_ENV) ??
            DEFAULT_SPONSOR_CAP_PER_HOUR
        );
    }

    private budget(): number {
        return (
            this.config.get<number>(SPONSOR_BUDGET_LAMPORTS_PER_HOUR_ENV) ??
            DEFAULT_SPONSOR_BUDGET_LAMPORTS_PER_HOUR
        );
    }

    private capped(): PayError {
        return new PayError(PayErrorCode.RATE_LIMITED, {
            retryAfter: this.wallets.retryAfter(),
        });
    }

    private async guard<T>(op: () => Promise<T>): Promise<T> {
        try {
            return await op();
        } catch (error) {
            const reason = error instanceof Error ? error.name : 'unknown';
            this.logger.warn(`sponsor cap store failed (${reason}); refusing`);
            throw new PayError(PayErrorCode.SPONSOR_UNAVAILABLE);
        }
    }
}
