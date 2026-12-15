import { Injectable } from '@nestjs/common';
import { Network, PaymentStatus } from '../../../../generated/prisma/enums';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { QuoteRepo } from '../../../common/repos/quote.repo';
import { RepoError } from '../../../common/errors/repo.error';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    RECORD_NOT_FOUND,
    UNIQUE_VIOLATION,
} from '../../../common/enums/prisma';
import { PAYABLE_INTENT_STATUSES } from '../../../common/enums/checkout';
import { DevnetConnection } from '../settlement/devnet-connection';
import { MainnetConnection } from '../settlement/mainnet-connection';
import { landed, refusedBeforeForwarding, sendSigned } from './broadcast';
import {
    PaymentResponseDto,
    PaymentRow,
    SubmitPaymentDto,
    paymentSelect,
    toPaymentResponse,
} from './dto';
import { SignedPayments } from './signed-payment';

const isPrismaError = (error: unknown, code: string) =>
    error instanceof RepoError && error.hasPrismaCode(code);

@Injectable()
export class PaymentsService {
    constructor(
        private readonly quoteRepo: QuoteRepo,
        private readonly paymentRepo: PaymentRepo,
        private readonly devnet: DevnetConnection,
        private readonly mainnet: MainnetConnection,
        private readonly signedPayments: SignedPayments,
    ) {}

    async submit(
        intentId: string,
        dto: SubmitPaymentDto,
    ): Promise<PaymentResponseDto> {
        return toPaymentResponse(await this.place(intentId, dto));
    }

    private async place(
        intentId: string,
        dto: SubmitPaymentDto,
    ): Promise<PaymentRow> {
        const quote = await this.quoteRepo.findUnique({
            where: { id: dto.quoteId },
            select: {
                intentId: true,
                reference: true,
                blockhash: true,
                owner: true,
                messageHash: true,
                relayerAllowanceLamports: true,
                inBaseUnits: true,
                expiresAt: true,
                intent: { select: { network: true, status: true } },
                payment: { select: paymentSelect },
            },
        });
        if (!quote || quote.intentId !== intentId) {
            throw new PayError(PayErrorCode.VALIDATION);
        }
        const existing = quote.payment;
        // INV-2: an expired quote is refused before anything is broadcast.
        const expired = Date.now() >= quote.expiresAt.getTime();
        const payable = PAYABLE_INTENT_STATUSES.includes(quote.intent.status);
        if (
            existing &&
            (existing.status !== PaymentStatus.PENDING || expired || !payable)
        ) {
            return existing;
        }
        if (expired) throw new PayError(PayErrorCode.QUOTE_EXPIRED);
        if (!payable) throw new PayError(PayErrorCode.INVOICE_NOT_PAYABLE);
        const rpc =
            quote.intent.network === Network.MAINNET
                ? this.mainnet
                : this.devnet;
        // A sponsored retry after it landed: co-signing would simulate an AlreadyProcessed
        // transaction and fail a payment that succeeded. The verifier settles the row.
        if (existing?.signature && quote.messageHash !== null) {
            if (await landed(rpc, existing.signature)) return existing;
        }

        const { payer, signature, raw } = await this.signedPayments.ready(
            Buffer.from(dto.signedTransaction, 'base64'),
            { ...quote, id: dto.quoteId },
        );
        // The row comes first, so a transaction that lands always has a payment to verify.
        let created = false;
        const row =
            existing ??
            (await this.paymentRepo
                .create({
                    data: {
                        intentId,
                        quoteId: dto.quoteId,
                        signature,
                        payer,
                        inBaseUnits: quote.inBaseUnits,
                    },
                    select: paymentSelect,
                })
                .then(
                    (fresh) => {
                        created = true;
                        return fresh;
                    },
                    (error: unknown) => this.replayRace(error, dto.quoteId),
                ));
        // A different signed transaction holds this quote and may still land: never send a second.
        if (row.signature !== signature) {
            throw new PayError(PayErrorCode.QUOTE_EXPIRED);
        }
        await sendSigned(rpc, raw).catch((error: unknown) =>
            this.failIfRejected(row.id, error, created),
        );
        return row;
    }

    // A first send refused before forwarding can never land: FAILED now. A timeout, rate
    // limit or outage may have sent it, and a resend may follow a send that landed, so
    // those rows stay PENDING for the verifier.
    private async failIfRejected(
        id: string,
        error: unknown,
        firstSend: boolean,
    ): Promise<never> {
        if (firstSend && refusedBeforeForwarding(error)) {
            await this.paymentRepo
                .update({
                    where: { id, status: PaymentStatus.PENDING },
                    data: { status: PaymentStatus.FAILED },
                })
                // Not found: the verifier settled the row first.
                .catch((lost: unknown) => {
                    if (!isPrismaError(lost, RECORD_NOT_FOUND)) throw lost;
                });
        }
        throw error;
    }

    // The same quote submitted twice at once: the loser of the unique index replays the winner.
    private async replayRace(
        error: unknown,
        quoteId: string,
    ): Promise<PaymentRow> {
        if (isPrismaError(error, UNIQUE_VIOLATION)) {
            const winner = await this.paymentRepo.findUnique({
                where: { quoteId },
                select: paymentSelect,
            });
            if (winner) return winner;
        }
        throw error;
    }
}
