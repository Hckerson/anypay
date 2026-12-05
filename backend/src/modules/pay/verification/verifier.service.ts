import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { findReference, FindReferenceError } from '@solana/pay';
import { NATIVE_MINT } from '@solana/spl-token';
import { Connection, PublicKey } from '@solana/web3.js';
import { Prisma } from '../../../../generated/prisma/client';
import {
    IntentStatus,
    Network,
    PaymentStatus,
} from '../../../../generated/prisma/enums';
import { CacheService } from '../../../common/cache/cache.service';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    VERIFY_LOCK_PREFIX,
    VERIFY_LOCK_TTL_SECONDS,
} from '../../../common/enums/verification';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { transferDelta } from '../../../lib/transfer-delta';
import { DevnetConnection } from '../settlement/devnet-connection';
import { IntentSettlerService } from './intent-settler.service';

const pendingSelect = {
    id: true,
    intentId: true,
    signature: true,
    submittedAt: true,
    quote: {
        select: { mint: true, reference: true, inBaseUnits: true, outUsdcMinor: true },
    },
    intent: { select: { network: true, destination: true, status: true } },
} as const satisfies Prisma.PaymentSelect;

type PendingPayment = Prisma.PaymentGetPayload<{ select: typeof pendingSelect }>;

type Outcome = Pick<
    Prisma.PaymentUpdateInput,
    'status' | 'signature' | 'usdcDeltaMinor' | 'inBaseUnits' | 'confirmedAt'
> & { status: PaymentStatus };

/** The only writer of payment and intent status (INV-4). */
@Injectable()
export class VerifierService {
    private readonly logger = new Logger(VerifierService.name);

    constructor(
        private readonly paymentRepo: PaymentRepo,
        private readonly settler: IntentSettlerService,
        private readonly cache: CacheService,
        private readonly devnet: DevnetConnection,
        private readonly config: ConfigService,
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
        for (const payment of payments) await this.verifyLocked(payment);
    }

    private async verifyLocked(payment: PendingPayment): Promise<void> {
        // MAINNET: task 6b adds the post − pre USDC delta check on the vendor's account.
        if (payment.intent.network !== Network.DEVNET) return;
        const lock = `${VERIFY_LOCK_PREFIX}${payment.id}`;
        if (!(await this.cache.acquireLock(lock, VERIFY_LOCK_TTL_SECONDS))) return;
        try {
            await this.verify(payment);
        } finally {
            await this.cache.releaseLock(lock);
        }
    }

    private async verify(payment: PendingPayment): Promise<void> {
        let outcome: Outcome | null;
        try {
            outcome = await this.devnet.run((c) => this.inspect(c, payment));
        } catch (error) {
            // DevnetConnection has logged it; the payment stays PENDING for the next sweep.
            if (error instanceof PayError && error.code === PayErrorCode.RPC_UNAVAILABLE) return;
            throw error;
        }
        if (!outcome) return;
        await this.paymentRepo.update({ where: { id: payment.id }, data: outcome });
        if (outcome.status === PaymentStatus.CONFIRMED || outcome.status === PaymentStatus.SHORT) {
            await this.settler.settle(payment.intentId);
        }
    }

    /** null = not on-chain yet and still inside the window. */
    private async inspect(c: Connection, payment: PendingPayment): Promise<Outcome | null> {
        const signature = payment.signature ?? (await this.findSignature(c, payment.quote.reference));
        const tx = signature
            ? await c.getTransaction(signature, {
                  commitment: 'confirmed',
                  maxSupportedTransactionVersion: 0,
              })
            : null;
        if (!signature || !tx) {
            const windowMs = this.config.getOrThrow<number>('VERIFY_WINDOW_MS');
            const expired = Date.now() - payment.submittedAt.getTime() >= windowMs;
            return expired ? { status: PaymentStatus.FAILED } : null;
        }
        const { quote } = payment;
        const result = transferDelta(tx, {
            reference: quote.reference,
            destination: payment.intent.destination,
            mint: quote.mint === NATIVE_MINT.toBase58() ? null : quote.mint,
        });
        if ('mismatch' in result) {
            this.logger.warn(`payment ${payment.id} unmatched: ${result.mismatch}`);
            return { status: PaymentStatus.UNMATCHED, signature };
        }
        const full = result.delta >= quote.inBaseUnits;
        let status: PaymentStatus = full ? PaymentStatus.CONFIRMED : PaymentStatus.SHORT;
        if (payment.intent.status === IntentStatus.PAID) status = PaymentStatus.DUPLICATE;
        return {
            status,
            signature,
            inBaseUnits: result.delta,
            // A short payment counts pro-rata, rounded down (vendor's favour).
            usdcDeltaMinor: full
                ? quote.outUsdcMinor
                : (result.delta * quote.outUsdcMinor) / quote.inBaseUnits,
            confirmedAt: new Date(),
        };
    }

    private findSignature(c: Connection, reference: string): Promise<string | null> {
        return findReference(c, new PublicKey(reference), { finality: 'confirmed' })
            .then((found) => found.signature)
            .catch((error: unknown) => {
                if (error instanceof FindReferenceError) return null;
                throw error;
            });
    }
}
