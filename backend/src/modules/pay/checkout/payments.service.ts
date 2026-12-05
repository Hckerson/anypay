import { Injectable } from '@nestjs/common';
import { PublicKey, Transaction } from '@solana/web3.js';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { QuoteRepo } from '../../../common/repos/quote.repo';
import { RepoError } from '../../../common/errors/repo.error';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { UNIQUE_VIOLATION } from '../../../common/enums/prisma';
import { DevnetConnection } from '../settlement/devnet-connection';
import {
    PaymentRow,
    StatusResponseDto,
    SubmitPaymentDto,
    paymentSelect,
} from './dto';

interface QuoteBinding {
    reference: string;
    blockhash: string;
}

/** The signed transaction must be the one quoted: same blockhash, carrying the quote reference. */
const parseSigned = (raw: Buffer, quote: QuoteBinding): Transaction => {
    let transaction: Transaction;
    try {
        transaction = Transaction.from(raw);
    } catch {
        throw new PayError(PayErrorCode.VALIDATION);
    }
    const reference = new PublicKey(quote.reference);
    const carriesReference = transaction.instructions.some((ix) =>
        ix.keys.some((key) => key.pubkey.equals(reference)),
    );
    if (
        transaction.recentBlockhash !== quote.blockhash ||
        !carriesReference ||
        !transaction.verifySignatures()
    ) {
        throw new PayError(PayErrorCode.VALIDATION);
    }
    return transaction;
};

@Injectable()
export class PaymentsService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly quoteRepo: QuoteRepo,
        private readonly paymentRepo: PaymentRepo,
        private readonly devnet: DevnetConnection,
    ) {}

    async submit(intentId: string, dto: SubmitPaymentDto): Promise<PaymentRow> {
        const quote = await this.quoteRepo.findUnique({
            where: { id: dto.quoteId },
            select: {
                intentId: true,
                reference: true,
                blockhash: true,
                inBaseUnits: true,
                expiresAt: true,
                payment: { select: paymentSelect },
            },
        });
        if (!quote || quote.intentId !== intentId) {
            throw new PayError(PayErrorCode.VALIDATION);
        }
        if (quote.payment) return quote.payment;
        // INV-2: an expired quote is refused before anything is broadcast.
        if (Date.now() >= quote.expiresAt.getTime()) {
            throw new PayError(PayErrorCode.QUOTE_EXPIRED);
        }

        const raw = Buffer.from(dto.signedTransaction, 'base64');
        const transaction = parseSigned(raw, quote);
        const signature = await this.devnet.run((c) => c.sendRawTransaction(raw));
        return this.paymentRepo
            .create({
                data: {
                    intentId,
                    quoteId: dto.quoteId,
                    signature,
                    payer: transaction.feePayer?.toBase58(),
                    inBaseUnits: quote.inBaseUnits,
                },
                select: paymentSelect,
            })
            .catch((error: unknown) => this.replayRace(error, dto.quoteId));
    }

    async status(intentId: string): Promise<StatusResponseDto> {
        const intent = await this.invoiceRepo.findUnique({
            where: { id: intentId },
            select: {
                status: true,
                usdcTargetMinor: true,
                usdcReceivedMinor: true,
                payments: {
                    select: paymentSelect,
                    orderBy: { submittedAt: 'asc' },
                },
            },
        });
        if (!intent) throw new PayError(PayErrorCode.NOT_FOUND);
        const remaining = intent.usdcTargetMinor - intent.usdcReceivedMinor;
        return {
            status: intent.status,
            usdcTargetMinor: intent.usdcTargetMinor.toString(),
            usdcReceivedMinor: intent.usdcReceivedMinor.toString(),
            remainingMinor: (remaining > 0n ? remaining : 0n).toString(),
            payments: intent.payments,
        };
    }

    // The same quote submitted twice at once: the loser of the unique index replays the winner.
    private async replayRace(error: unknown, quoteId: string): Promise<PaymentRow> {
        if (error instanceof RepoError && error.hasPrismaCode(UNIQUE_VIOLATION)) {
            const winner = await this.paymentRepo.findUnique({
                where: { quoteId },
                select: paymentSelect,
            });
            if (winner) return winner;
        }
        throw error;
    }
}
