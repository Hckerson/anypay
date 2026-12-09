import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '../../../../generated/prisma/client';
import { Network, PaymentStatus } from '../../../../generated/prisma/enums';
import { CacheService } from '../../../common/cache/cache.service';
import { PayError } from '../../../common/errors/pay.error';
import { RepoError } from '../../../common/errors/repo.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { RECORD_NOT_FOUND } from '../../../common/enums/prisma';
import {
    VERIFY_LOCK_PREFIX,
    VERIFY_LOCK_TTL_SECONDS,
    VERIFY_RPC_TIMEOUT_MS,
} from '../../../common/enums/verification';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { withTimeout } from '../../../lib/with-timeout';
import { DevnetConnection } from '../settlement/devnet-connection';
import { MainnetConnection } from '../settlement/mainnet-connection';
import { RelayerCap } from '../settlement/relayer-cap';
import { IntentSettlerService } from './intent-settler.service';
import {
    type Outcome,
    type PendingPayment,
    PaymentInspectorService,
    pendingSelect,
} from './payment-inspector.service';

const COUNTED: PaymentStatus[] = [PaymentStatus.CONFIRMED, PaymentStatus.SHORT];

/** The only writer of payment and intent status (INV-4). */
@Injectable()
export class VerifierService {
    private readonly logger = new Logger(VerifierService.name);

    constructor(
        private readonly paymentRepo: PaymentRepo,
        private readonly inspector: PaymentInspectorService,
        private readonly settler: IntentSettlerService,
        private readonly cache: CacheService,
        private readonly devnet: DevnetConnection,
        private readonly mainnet: MainnetConnection,
        private readonly relayerCap: RelayerCap,
    ) {}

    verifyIntent(intentId: string): Promise<void> {
        return this.verifyWhere({ intentId, status: PaymentStatus.PENDING });
    }

    verifyPending(): Promise<void> {
        return this.verifyWhere({ status: PaymentStatus.PENDING });
    }

    private async verifyWhere(where: Prisma.PaymentWhereInput): Promise<void> {
        const payments = await this.paymentRepo.findMany({
            where,
            select: pendingSelect,
            orderBy: { submittedAt: 'asc' },
        });
        for (const payment of payments) {
            // One failing payment never starves the rest of the sweep.
            try {
                await this.verifyLocked(payment);
            } catch (error) {
                const reason = error instanceof Error ? error.name : 'unknown';
                this.logger.error(
                    `payment ${payment.id} verification failed: ${reason}`,
                );
            }
        }
    }

    private async verifyLocked(payment: PendingPayment): Promise<void> {
        const lock = `${VERIFY_LOCK_PREFIX}${payment.id}`;
        const token = await this.cache.acquireLock(
            lock,
            VERIFY_LOCK_TTL_SECONDS,
        );
        if (!token) return;
        try {
            await this.verify(payment);
        } finally {
            await this.cache.releaseLock(lock, token);
        }
    }

    private async verify(payment: PendingPayment): Promise<void> {
        let outcome: Outcome | null;
        try {
            const rpc =
                payment.intent.network === Network.MAINNET
                    ? this.mainnet
                    : this.devnet;
            outcome = await rpc.run((c) =>
                withTimeout(
                    this.inspector.inspect(c, payment),
                    VERIFY_RPC_TIMEOUT_MS,
                ),
            );
        } catch (error) {
            // The connection has logged it; the payment stays PENDING for the next sweep.
            if (
                error instanceof PayError &&
                error.code === PayErrorCode.RPC_UNAVAILABLE
            )
                return;
            throw error;
        }
        if (!outcome || !(await this.writeOnce(payment.id, outcome))) return;
        // A sponsored payment that landed and failed cost the relayer its fee: counted once
        // per payment (writeOnce), never thrown. An unlanded expiry (no signature) cost nothing.
        if (
            outcome.status === PaymentStatus.FAILED &&
            outcome.signature &&
            payment.quote.messageHash !== null
        ) {
            await this.relayerCap.recordFailure(
                payment.intent.network,
                payment.quote.owner,
            );
        }
        if (outcome.signature && COUNTED.includes(outcome.status)) {
            await this.settler.settle(payment.intentId, {
                id: payment.id,
                signature: outcome.signature,
            });
        }
    }

    /** Writes only over PENDING; false when another run already verified it. */
    private writeOnce(id: string, outcome: Outcome): Promise<boolean> {
        return this.paymentRepo
            .update({
                where: { id, status: PaymentStatus.PENDING },
                data: outcome,
            })
            .then(
                () => true,
                (error: unknown) => {
                    if (
                        error instanceof RepoError &&
                        error.hasPrismaCode(RECORD_NOT_FOUND)
                    ) {
                        return false;
                    }
                    throw error;
                },
            );
    }
}
