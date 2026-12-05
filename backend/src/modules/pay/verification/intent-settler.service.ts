import { Injectable } from '@nestjs/common';
import { IntentStatus, PaymentStatus } from '../../../../generated/prisma/enums';
import { RepoError } from '../../../common/errors/repo.error';
import { RECORD_NOT_FOUND, UNIQUE_VIOLATION } from '../../../common/enums/prisma';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { ReceiptRepo } from '../../../common/repos/receipt.repo';

const SETTLEABLE: IntentStatus[] = [IntentStatus.OPEN, IntentStatus.PARTIAL];
const COUNTED: PaymentStatus[] = [PaymentStatus.CONFIRMED, PaymentStatus.SHORT];

/** A concurrent verifier already moved the intent on (INV-5): the guarded write is a no-op. */
const alreadySettled = (error: unknown): void => {
    if (
        error instanceof RepoError &&
        (error.hasPrismaCode(RECORD_NOT_FOUND) || error.hasPrismaCode(UNIQUE_VIOLATION))
    ) {
        return;
    }
    throw error;
};

/** Recomputes an intent's received total from its counted payments and moves it to PARTIAL or PAID. */
@Injectable()
export class IntentSettlerService {
    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly receiptRepo: ReceiptRepo,
    ) {}

    async settle(intentId: string): Promise<void> {
        const intent = await this.invoiceRepo.findUnique({
            where: { id: intentId },
            select: {
                status: true,
                usdcTargetMinor: true,
                payments: {
                    where: { status: { in: COUNTED } },
                    select: { signature: true, usdcDeltaMinor: true },
                },
            },
        });
        if (!intent || !SETTLEABLE.includes(intent.status)) return;

        const received = intent.payments.reduce(
            (sum, p) => sum + (p.usdcDeltaMinor ?? 0n),
            0n,
        );
        // Only an OPEN or PARTIAL intent moves; a PAID one never transitions twice.
        const open = { id: intentId, status: { in: SETTLEABLE } };

        // INV-1: PAID only when what arrived covers the target.
        if (received >= intent.usdcTargetMinor) {
            await this.receiptRepo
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
                .catch(alreadySettled);
        } else if (received > 0n) {
            await this.invoiceRepo
                .update({
                    where: open,
                    data: { status: IntentStatus.PARTIAL, usdcReceivedMinor: received },
                })
                .catch(alreadySettled);
        }
    }
}
