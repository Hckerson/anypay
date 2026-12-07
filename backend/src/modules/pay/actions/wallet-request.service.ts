import { Injectable } from '@nestjs/common';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { SOLANA_PAY_DEFAULT_MINT } from '../../../common/enums/actions';
import { QuotesService } from '../checkout/quotes.service';
import { type InvoiceSummary, summarySelect } from './invoice-summary';

export interface WalletTransaction {
    transaction: string;
    intent: InvoiceSummary;
}

/**
 * Blink and Solana Pay transaction requests: the wallet signs and broadcasts itself, so we
 * never see the signed transaction. We build it with the same quote engine as the web
 * checkout (same price, same per-quote reference, INV-11) and record a PENDING payment with
 * no signature; the verifier then finds the transaction by the quote's reference.
 */
@Injectable()
export class WalletRequestService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly paymentRepo: PaymentRepo,
        private readonly quotes: QuotesService,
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
        const quote = await this.quotes.create(intentId, {
            owner: account,
            mint: mint ?? SOLANA_PAY_DEFAULT_MINT[intent.network],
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
        return { transaction: quote.transaction, intent };
    }
}
