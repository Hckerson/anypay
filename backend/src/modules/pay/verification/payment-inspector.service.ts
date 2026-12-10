import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NATIVE_MINT } from '@solana/spl-token';
import { Connection, PublicKey } from '@solana/web3.js';
import { Prisma } from '../../../../generated/prisma/client';
import { Network, PaymentStatus } from '../../../../generated/prisma/enums';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    TransferMismatch,
    VERIFY_REFERENCE_SCAN_LIMIT,
} from '../../../common/enums/verification';
import {
    type TransferDelta,
    type TransferExpectation,
    transferDelta,
} from '../../../lib/transfer-delta';

export const pendingSelect = {
    id: true,
    intentId: true,
    signature: true,
    submittedAt: true,
    quote: {
        select: {
            mint: true,
            reference: true,
            inBaseUnits: true,
            outUsdcMinor: true,
            owner: true,
            messageHash: true,
        },
    },
    intent: { select: { network: true, destination: true } },
} as const satisfies Prisma.PaymentSelect;

export type PendingPayment = Prisma.PaymentGetPayload<{
    select: typeof pendingSelect;
}>;

export type Outcome = Pick<
    Prisma.PaymentUpdateInput,
    'usdcDeltaMinor' | 'inBaseUnits' | 'confirmedAt'
> & { status: PaymentStatus; signature?: string };

const expectationOf = ({
    quote,
    intent,
}: PendingPayment): TransferExpectation => ({
    reference: quote.reference,
    destination: intent.destination,
    // Mainnet swaps land as USDC; devnet transfers move the quoted token itself.
    mint:
        intent.network === Network.MAINNET
            ? USDC_MINT[Network.MAINNET]
            : quote.mint === NATIVE_MINT.toBase58()
              ? null
              : quote.mint,
});

const judge = (
    { quote, intent }: PendingPayment,
    signature: string,
    result: TransferDelta,
): Outcome => {
    if ('mismatch' in result) {
        const failed = result.mismatch === TransferMismatch.FAILED_ON_CHAIN;
        return {
            status: failed ? PaymentStatus.FAILED : PaymentStatus.UNMATCHED,
            signature,
        };
    }
    const { delta } = result;
    if (intent.network === Network.MAINNET) {
        const full = delta >= quote.outUsdcMinor;
        return {
            status: full ? PaymentStatus.CONFIRMED : PaymentStatus.SHORT,
            signature,
            usdcDeltaMinor: delta,
            confirmedAt: new Date(),
        };
    }
    // What the VENDOR is owed. A sponsored devnet quote is USDC only and its inBaseUnits also
    // carries the relayer's reimbursement (to another account), so the vendor is owed the bill.
    const owed =
        quote.messageHash !== null ? quote.outUsdcMinor : quote.inBaseUnits;
    const full = delta >= owed;
    return {
        status: full ? PaymentStatus.CONFIRMED : PaymentStatus.SHORT,
        signature,
        inBaseUnits: delta,
        // A short devnet transfer counts pro-rata, rounded down (vendor's favour).
        usdcDeltaMinor: full
            ? quote.outUsdcMinor
            : (delta * quote.outUsdcMinor) / owed,
        confirmedAt: new Date(),
    };
};

/** Reads the chain for one payment and decides its outcome; writes nothing. */
@Injectable()
export class PaymentInspectorService {
    private readonly logger = new Logger(PaymentInspectorService.name);

    constructor(private readonly config: ConfigService) {}

    /** null = nothing conclusive yet and still inside the verification window. */
    async inspect(
        c: Connection,
        payment: PendingPayment,
    ): Promise<Outcome | null> {
        const expected = expectationOf(payment);
        if (payment.signature) {
            const tx = await this.fetch(c, payment.signature);
            if (tx)
                return this.logged(
                    payment,
                    judge(
                        payment,
                        payment.signature,
                        transferDelta(tx, expected),
                    ),
                );
            return this.expired(payment)
                ? { status: PaymentStatus.FAILED }
                : null;
        }
        // No recorded signature: a failed or spam transaction can carry a public
        // reference, so take the newest successful one that actually pays.
        const candidates = await c.getSignaturesForAddress(
            new PublicKey(payment.quote.reference),
            { limit: VERIFY_REFERENCE_SCAN_LIMIT },
            'confirmed',
        );
        let mismatched: string | undefined;
        for (const { signature, err } of candidates) {
            if (err !== null) continue;
            const tx = await this.fetch(c, signature);
            if (!tx) continue;
            const result = transferDelta(tx, expected);
            if ('delta' in result) return judge(payment, signature, result);
            mismatched ??= signature;
        }
        if (!this.expired(payment)) return null;
        return this.logged(
            payment,
            mismatched
                ? { status: PaymentStatus.UNMATCHED, signature: mismatched }
                : { status: PaymentStatus.FAILED },
        );
    }

    private fetch(c: Connection, signature: string) {
        return c.getTransaction(signature, {
            commitment: 'confirmed',
            maxSupportedTransactionVersion: 0,
        });
    }

    private expired(payment: PendingPayment): boolean {
        const windowMs = this.config.getOrThrow<number>('VERIFY_WINDOW_MS');
        return Date.now() - payment.submittedAt.getTime() >= windowMs;
    }

    private logged(payment: PendingPayment, outcome: Outcome): Outcome {
        if (
            outcome.status === PaymentStatus.UNMATCHED ||
            outcome.status === PaymentStatus.FAILED
        ) {
            this.logger.warn(`payment ${payment.id} ${outcome.status}`);
        }
        return outcome;
    }
}
