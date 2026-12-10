import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus } from '../../../../generated/prisma/enums';
import { CacheService } from '../../../common/cache/cache.service';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { PAYABLE_INTENT_STATUSES } from '../../../common/enums/checkout';
import {
    SOLANA_PAY_DEFAULT_MINT,
    WALLET_QUOTE_CACHE_PREFIX,
    WALLET_REQUEST_MAX_OPEN,
} from '../../../common/enums/actions';
import { QuotesService } from '../checkout/quotes.service';
import { type InvoiceSummary, summarySelect } from './invoice-summary';

export interface WalletTransaction {
    transaction: string;
    intent: InvoiceSummary;
}

/** A booked wallet request, reused while its quote is live and the amount still matches. */
interface CachedRequest {
    transaction: string;
    outUsdcMinor: string;
}

/**
 * Blink and Solana Pay transaction requests: the wallet signs and broadcasts itself, so we
 * never see the signed transaction. We build it with the same quote engine as the web
 * checkout (same price, same per-quote reference, INV-11) and record a PENDING payment with
 * no signature; the verifier then finds the transaction by the quote's reference.
 * Anyone can POST, so a repeat from the same buyer and token reuses its live quote, and an
 * invoice holds at most WALLET_REQUEST_MAX_OPEN open requests inside the verify window.
 */
@Injectable()
export class WalletRequestService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly paymentRepo: PaymentRepo,
        private readonly quotes: QuotesService,
        private readonly cache: CacheService,
        private readonly config: ConfigService,
    ) {}

    async summary(intentId: string): Promise<InvoiceSummary> {
        const intent = await this.invoiceRepo.findUnique({
            where: { id: intentId },
            select: summarySelect,
        });
        if (!intent) throw new PayError(PayErrorCode.NOT_FOUND);
        return intent;
    }

    async build(
        intentId: string,
        account: string,
        mint: string | undefined,
    ): Promise<WalletTransaction> {
        const intent = await this.summary(intentId);
        const payWith = mint ?? SOLANA_PAY_DEFAULT_MINT[intent.network];
        const key = `${WALLET_QUOTE_CACHE_PREFIX}${intentId}:${account}:${payWith}`;
        const remaining = intent.usdcTargetMinor - intent.usdcReceivedMinor;
        // A cache outage only costs the reuse, never the request.
        const cached = await this.cache
            .getJson<CachedRequest>(key)
            .catch(() => null);
        if (
            cached?.outUsdcMinor === remaining.toString() &&
            PAYABLE_INTENT_STATUSES.includes(intent.status)
        ) {
            return { transaction: cached.transaction, intent };
        }
        await this.assertRoomFor(intentId);

        const quote = await this.quotes.create(intentId, {
            owner: account,
            mint: payWith,
        });
        await this.paymentRepo.create({
            data: {
                intentId,
                quoteId: quote.quoteId,
                payer: account,
                inBaseUnits: BigInt(quote.inBaseUnits),
            },
            select: { id: true },
        });
        const ttlSeconds = Math.floor(
            (quote.expiresAt.getTime() - Date.now()) / 1000,
        );
        if (ttlSeconds > 0) {
            const entry: CachedRequest = {
                transaction: quote.transaction,
                outUsdcMinor: quote.outUsdcMinor,
            };
            await this.cache
                .setJson(key, entry, ttlSeconds)
                .catch(() => undefined);
        }
        return { transaction: quote.transaction, intent };
    }

    /** Refuses a new request while the invoice already holds the maximum open ones. */
    private async assertRoomFor(intentId: string): Promise<void> {
        const windowMs = this.config.getOrThrow<number>('VERIFY_WINDOW_MS');
        const open = await this.paymentRepo.findMany({
            where: {
                intentId,
                status: PaymentStatus.PENDING,
                signature: null,
                submittedAt: { gt: new Date(Date.now() - windowMs) },
            },
            select: { id: true },
            take: WALLET_REQUEST_MAX_OPEN,
        });
        if (open.length >= WALLET_REQUEST_MAX_OPEN) {
            throw new PayError(PayErrorCode.RATE_LIMITED);
        }
    }
}
