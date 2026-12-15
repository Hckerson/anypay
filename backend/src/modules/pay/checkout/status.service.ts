import { Injectable, Logger } from '@nestjs/common';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { CacheService } from '../../../common/cache/cache.service';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    STATUS_VERIFY_BUDGET_MS,
    STATUS_VERIFY_KEY_PREFIX,
    STATUS_VERIFY_TTL_SECONDS,
} from '../../../common/enums/checkout';
import { withTimeout } from '../../../lib/with-timeout';
import { VerifierService } from '../verification/verifier.service';
import { StatusResponseDto, paymentSelect, toPaymentResponse } from './dto';

@Injectable()
export class StatusService {
    private readonly logger = new Logger(StatusService.name);

    constructor(
        private readonly invoiceRepo: InvoiceRepo,
        private readonly verifier: VerifierService,
        private readonly cache: CacheService,
    ) {}

    async status(intentId: string): Promise<StatusResponseDto> {
        // Unknown ids answer NOT_FOUND before they can create a throttle key.
        const before = await this.read(intentId);
        const intent = (await this.verifyThrottled(intentId))
            ? await this.read(intentId)
            : before;
        const remaining = intent.usdcTargetMinor - intent.usdcReceivedMinor;
        return {
            status: intent.status,
            usdcTargetMinor: intent.usdcTargetMinor.toString(),
            usdcReceivedMinor: intent.usdcReceivedMinor.toString(),
            remainingMinor: (remaining > 0n ? remaining : 0n).toString(),
            payments: intent.payments.map(toPaymentResponse),
        };
    }

    private async read(intentId: string) {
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
        return intent;
    }

    /**
     * Polls drive verification, at most once per interval per intent, and wait at
     * most STATUS_VERIFY_BUDGET_MS for it. A slower run keeps its own lock and
     * finishes in the background; any failure is logged and never blocks the answer.
     * Resolves true when verification completed within the budget.
     */
    private async verifyThrottled(intentId: string): Promise<boolean> {
        try {
            const slot = await this.cache.acquireLock(
                `${STATUS_VERIFY_KEY_PREFIX}${intentId}`,
                STATUS_VERIFY_TTL_SECONDS,
            );
            if (!slot) return false;
            const run = this.verifier.verifyIntent(intentId);
            // Logs a run that fails after the budget, which the race would otherwise drop silently.
            run.catch((error: unknown) => this.skipped(intentId, error));
            await withTimeout(run, STATUS_VERIFY_BUDGET_MS);
            return true;
        } catch (error) {
            this.skipped(intentId, error);
            return false;
        }
    }

    private skipped(intentId: string, error: unknown): void {
        const reason = error instanceof Error ? error.name : 'unknown';
        this.logger.warn(`verify ${intentId} skipped: ${reason}`);
    }
}
