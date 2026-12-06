import { Injectable } from '@nestjs/common';
import {
    IntentStatus,
    PaymentStatus,
} from '../../../../generated/prisma/enums';
import { RepoError } from '../../../common/errors/repo.error';
import {
    RECORD_NOT_FOUND,
    UNIQUE_VIOLATION,
} from '../../../common/enums/prisma';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { ReceiptRepo } from '../../../common/repos/receipt.repo';

const SETTLEABLE: IntentStatus[] = [IntentStatus.OPEN, IntentStatus.PARTIAL];
const COUNTED: PaymentStatus[] = [PaymentStatus.CONFIRMED, PaymentStatus.SHORT];

/** A concurrent verifier already moved the row on (INV-5): the guarded write lost. */
const lostRace = (error: unknown): false => {
    if (
        error instanceof RepoError &&
        (error.hasPrismaCode(RECORD_NOT_FOUND) ||
            error.hasPrismaCode(UNIQUE_VIOLATION))
    ) {
        return false;
    }
    throw error;
};

interface CountedPayment {
    id: string;
    signature: string;
}

/** Recomputes an intent's received total from its counted payments and moves it to PARTIAL or PAID. */
@Injectable()
export class IntentSettlerService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly paymentRepo: PaymentRepo,
        private readonly receiptRepo: ReceiptRepo,
    ) {}

    async settle(intentId: string, payment: CountedPayment): Promise<void> {
        const intent = await this.read(intentId);
        if (!intent) return;
        if (intent.status === IntentStatus.PAID) {
            return this.duplicateIfUncounted(intent, payment);
        }
        if (!SETTLEABLE.includes(intent.status)) return;

        const received = intent.payments.reduce(
            (sum, p) => sum + (p.usdcDeltaMinor ?? 0n),
            0n,
        );
        // Only an OPEN or PARTIAL intent moves; a PAID one never transitions twice.
        const open = { id: intentId, status: { in: SETTLEABLE } };

        // INV-1: PAID only when what arrived covers the target.
        if (received >= intent.usdcTargetMinor) {
            const paid = await this.receiptRepo
                .createWithIntentUpdate(
                    {
                        where: open,
                        data: {
                            status: IntentStatus.PAID,
                            paidAt: new Date(),
                            usdcReceivedMinor: received,
                        },
                    },
                    {
                        data: {
                            intentId,
                            signatures: intent.payments.flatMap((p) =>
                                p.signature ? [p.signature] : [],
                            ),
                            overpayMinor: received - intent.usdcTargetMinor,
                        },
                    },
                )
                .then(() => true, lostRace);
            if (paid) return;
            // Another run paid the intent first; this payment may not be in its receipt.
            const latest = await this.read(intentId);
            if (latest?.status === IntentStatus.PAID) {
                await this.duplicateIfUncounted(latest, payment);
            }
        } else if (received > 0n) {
            await this.invoiceRepo
                .update({
                    // Never lower a total a concurrent run has already raised.
                    where: { ...open, usdcReceivedMinor: { lt: received } },
                    data: {
                        status: IntentStatus.PARTIAL,
                        usdcReceivedMinor: received,
                    },
                })
                .catch(lostRace);
        }
    }

    private read(intentId: string) {
        return this.invoiceRepo.findUnique({
            where: { id: intentId },
            select: {
                status: true,
                usdcTargetMinor: true,
                receipt: { select: { signatures: true } },
                payments: {
                    where: { status: { in: COUNTED } },
                    select: { signature: true, usdcDeltaMinor: true },
                },
            },
        });
    }

    /** INV-5: money that arrived after the PAID transition is recorded, never counted. */
    private async duplicateIfUncounted(
        intent: { receipt: { signatures: string[] } | null },
        payment: CountedPayment,
    ): Promise<void> {
        if (intent.receipt?.signatures.includes(payment.signature)) return;
        await this.paymentRepo
            .update({
                where: { id: payment.id, status: { in: COUNTED } },
                data: { status: PaymentStatus.DUPLICATE },
            })
            .catch(lostRace);
    }
}
