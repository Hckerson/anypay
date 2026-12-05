import { Keypair, PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import { Prisma } from '../../../../generated/prisma/client';
import { IntentStatus, PaymentStatus } from '../../../../generated/prisma/enums';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { QuoteRepo } from '../../../common/repos/quote.repo';
import { RepoError } from '../../../common/errors/repo.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { UNIQUE_VIOLATION } from '../../../common/enums/prisma';
import { DevnetConnection } from '../settlement/devnet-connection';
import { PaymentsService } from './payments.service';

const INTENT_ID = 'a0e5d0c8-0000-4000-8000-000000000001';
const QUOTE_ID = 'b1f6e1d9-0000-4000-8000-000000000002';
const SIGNATURE = '5ig'.padEnd(88, 'x');
const BLOCKHASH = Keypair.generate().publicKey.toBase58();
const buyer = Keypair.generate();
const reference = Keypair.generate().publicKey;

const PAYMENT = {
    id: 'c2a7f2ea-0000-4000-8000-000000000003',
    status: PaymentStatus.PENDING,
    signature: SIGNATURE,
    submittedAt: new Date('2026-12-05T12:00:00.000Z'),
};

const signed = ({
    blockhash = BLOCKHASH,
    withReference = true,
    sign = true,
}: { blockhash?: string; withReference?: boolean; sign?: boolean } = {}) => {
    const transfer = SystemProgram.transfer({
        fromPubkey: buyer.publicKey,
        toPubkey: Keypair.generate().publicKey,
        lamports: 1_000n,
    });
    if (withReference) {
        transfer.keys.push({ pubkey: reference, isSigner: false, isWritable: false });
    }
    const tx = new Transaction({ feePayer: buyer.publicKey, blockhash, lastValidBlockHeight: 99 }).add(transfer);
    if (sign) tx.sign(buyer);
    return tx.serialize({ requireAllSignatures: false, verifySignatures: false }).toString('base64');
};

const quoteRow = (data: Record<string, unknown> = {}) => ({
    intentId: INTENT_ID,
    reference: reference.toBase58(),
    blockhash: BLOCKHASH,
    inBaseUnits: 1_000n,
    expiresAt: new Date(Date.now() + 60_000),
    payment: null,
    ...data,
});

const setup = ({
    quote = quoteRow(),
    create = jest.fn().mockResolvedValue(PAYMENT),
    intent = null as Record<string, unknown> | null,
}: { quote?: Record<string, unknown> | null; create?: jest.Mock; intent?: Record<string, unknown> | null } = {}) => {
    const sendRawTransaction = jest.fn().mockResolvedValue(SIGNATURE);
    const paymentRepo = { create, findUnique: jest.fn().mockResolvedValue(PAYMENT) };
    const service = new PaymentsService(
        { findUnique: jest.fn().mockResolvedValue(intent) } as unknown as InvoiceRepo,
        { findUnique: jest.fn().mockResolvedValue(quote) } as unknown as QuoteRepo,
        paymentRepo as unknown as PaymentRepo,
        {
            run: (op: (c: unknown) => Promise<unknown>) => op({ sendRawTransaction }),
        } as unknown as DevnetConnection,
    );
    return { service, sendRawTransaction, paymentRepo };
};

const submit = (service: PaymentsService, signedTransaction = signed()) =>
    service.submit(INTENT_ID, { quoteId: QUOTE_ID, signedTransaction });

describe('PaymentsService.submit', () => {
    it('broadcasts the signed transaction and records a PENDING payment', async () => {
        const { service, sendRawTransaction, paymentRepo } = setup();
        await expect(submit(service)).resolves.toEqual(PAYMENT);
        expect(sendRawTransaction).toHaveBeenCalledTimes(1);
        expect(paymentRepo.create.mock.calls[0][0].data).toEqual({
            intentId: INTENT_ID,
            quoteId: QUOTE_ID,
            signature: SIGNATURE,
            payer: buyer.publicKey.toBase58(),
            inBaseUnits: 1_000n,
        });
    });

    it('INV-2 rejects payment after quote expiry', async () => {
        const { service, sendRawTransaction } = setup({
            quote: quoteRow({ expiresAt: new Date(Date.now() - 1) }),
        });
        await expect(submit(service)).rejects.toMatchObject({ code: PayErrorCode.QUOTE_EXPIRED });
        expect(sendRawTransaction).not.toHaveBeenCalled();
    });

    it('returns the existing payment when the same quote is submitted again', async () => {
        const { service, sendRawTransaction, paymentRepo } = setup({ quote: quoteRow({ payment: PAYMENT }) });
        await expect(submit(service)).resolves.toBe(PAYMENT);
        expect(sendRawTransaction).not.toHaveBeenCalled();
        expect(paymentRepo.create).not.toHaveBeenCalled();
    });

    it('returns the winner when two submissions of one quote race', async () => {
        const race = new RepoError(
            'Failed to create payment',
            500,
            new Prisma.PrismaClientKnownRequestError('unique', { code: UNIQUE_VIOLATION, clientVersion: 'test' }),
        );
        const { service } = setup({ create: jest.fn().mockRejectedValue(race) });
        await expect(submit(service)).resolves.toEqual(PAYMENT);
    });

    it.each([
        ['another blockhash', () => signed({ blockhash: Keypair.generate().publicKey.toBase58() })],
        ['no quote reference', () => signed({ withReference: false })],
        ['no signature', () => signed({ sign: false })],
        ['bytes that are not a transaction', () => Buffer.from('nope').toString('base64')],
    ])('rejects a transaction with %s before broadcasting', async (_, make) => {
        const { service, sendRawTransaction } = setup();
        await expect(submit(service, make())).rejects.toMatchObject({ code: PayErrorCode.VALIDATION });
        expect(sendRawTransaction).not.toHaveBeenCalled();
    });

    it.each([
        ['unknown', null],
        ['belonging to another intent', quoteRow({ intentId: 'other' })],
    ])('rejects a quote %s', async (_, quote) => {
        const { service } = setup({ quote });
        await expect(submit(service)).rejects.toMatchObject({ code: PayErrorCode.VALIDATION });
    });
});

describe('PaymentsService.status', () => {
    it('reports the remaining amount with each payment', async () => {
        const { service } = setup({
            intent: {
                status: IntentStatus.PARTIAL,
                usdcTargetMinor: 16_129_033n,
                usdcReceivedMinor: 6_129_033n,
                payments: [PAYMENT],
            },
        });
        await expect(service.status(INTENT_ID)).resolves.toEqual({
            status: IntentStatus.PARTIAL,
            usdcTargetMinor: '16129033',
            usdcReceivedMinor: '6129033',
            remainingMinor: '10000000',
            payments: [PAYMENT],
        });
    });

    it('never reports a negative remainder on an overpaid intent', async () => {
        const { service } = setup({
            intent: { status: IntentStatus.PAID, usdcTargetMinor: 100n, usdcReceivedMinor: 150n, payments: [] },
        });
        await expect(service.status(INTENT_ID)).resolves.toMatchObject({ remainingMinor: '0' });
    });

    it('returns NOT_FOUND for an unknown intent', async () => {
        const { service } = setup();
        await expect(service.status(INTENT_ID)).rejects.toMatchObject({ code: PayErrorCode.NOT_FOUND });
    });
});
