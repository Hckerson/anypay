import {
    Keypair,
    SystemProgram,
    Transaction,
    TransactionMessage,
    VersionedTransaction,
} from '@solana/web3.js';
import { Prisma } from '../../../../generated/prisma/client';
import {
    IntentStatus,
    Network,
    PaymentStatus,
} from '../../../../generated/prisma/enums';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { QuoteRepo } from '../../../common/repos/quote.repo';
import { RepoError } from '../../../common/errors/repo.error';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    RECORD_NOT_FOUND,
    UNIQUE_VIOLATION,
} from '../../../common/enums/prisma';
import { DevnetConnection } from '../settlement/devnet-connection';
import { MainnetConnection } from '../settlement/mainnet-connection';
import type { RelayerService } from '../settlement/relayer.service';
import { messageHash } from '../settlement/message-hash';
import { encodeBase58 } from '../../../lib/base58';
import { PaymentsService } from './payments.service';
import { SignedPayments } from './signed-payment';

const INTENT_ID = 'a0e5d0c8-0000-4000-8000-000000000001';
const QUOTE_ID = 'b1f6e1d9-0000-4000-8000-000000000002';
const SIGNATURE = '5ig'.padEnd(88, 'x');
const BLOCKHASH = Keypair.generate().publicKey.toBase58();
const buyer = Keypair.generate();
const reference = Keypair.generate().publicKey;
const relayer = Keypair.generate().publicKey;
const RELAYER_SIG = 'R3lay'.padEnd(88, 'x');
const COSIGNED = Buffer.from('cosigned-bytes');

const PAYMENT = {
    id: 'c2a7f2ea-0000-4000-8000-000000000003',
    status: PaymentStatus.PENDING,
    signature: SIGNATURE,
    submittedAt: new Date('2026-12-05T12:00:00.000Z'),
    usdcDeltaMinor: null,
    payer: null,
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
        transfer.keys.push({
            pubkey: reference,
            isSigner: false,
            isWritable: false,
        });
    }
    const tx = new Transaction({
        feePayer: buyer.publicKey,
        blockhash,
        lastValidBlockHeight: 99,
    }).add(transfer);
    if (sign) tx.sign(buyer);
    return tx
        .serialize({ requireAllSignatures: false, verifySignatures: false })
        .toString('base64');
};

/** A buyer-signed v0 transaction, the shape every mainnet quote has. */
const signedV0 = ({
    blockhash = BLOCKHASH,
    withReference = true,
}: { blockhash?: string; withReference?: boolean } = {}) => {
    const transfer = SystemProgram.transfer({
        fromPubkey: buyer.publicKey,
        toPubkey: buyer.publicKey,
        lamports: 0n,
    });
    if (withReference) {
        transfer.keys.push({
            pubkey: reference,
            isSigner: false,
            isWritable: false,
        });
    }
    const tx = new VersionedTransaction(
        new TransactionMessage({
            payerKey: buyer.publicKey,
            recentBlockhash: blockhash,
            instructions: [transfer],
        }).compileToV0Message(),
    );
    tx.sign([buyer]);
    return Buffer.from(tx.serialize()).toString('base64');
};

const quoteRow = (data: Record<string, unknown> = {}) => ({
    intentId: INTENT_ID,
    reference: reference.toBase58(),
    blockhash: BLOCKHASH,
    owner: buyer.publicKey.toBase58(),
    messageHash: null,
    relayerAllowanceLamports: null,
    inBaseUnits: 1_000n,
    expiresAt: new Date(Date.now() + 60_000),
    intent: { network: Network.DEVNET, status: IntentStatus.OPEN },
    payment: null,
    ...data,
});

const mainnetQuote = (data: Record<string, unknown> = {}) =>
    quoteRow({
        intent: { network: Network.MAINNET, status: IntentStatus.OPEN },
        ...data,
    });

/** The fee payer's signature in base58: the id the cluster will give the transaction. */
const sigOf = (b64: string, network: Network) => {
    const raw = Buffer.from(b64, 'base64');
    return encodeBase58(
        network === Network.MAINNET
            ? VersionedTransaction.deserialize(raw).signatures[0]
            : Transaction.from(raw).signature!,
    );
};

/** Prisma returns the row it wrote. */
/** The same v0 transaction with one byte of the payer's signature flipped. */
const corruptV0 = () => {
    const raw = Buffer.from(signedV0(), 'base64');
    raw[1] ^= 0xff; // byte 0 is the signature count
    return raw.toString('base64');
};

/** A sponsored v0 transaction: the relayer pays the fee, the buyer has signed as owner. */
const sponsoredV0 = () => {
    const tx = new VersionedTransaction(
        new TransactionMessage({
            payerKey: relayer,
            recentBlockhash: BLOCKHASH,
            instructions: [
                SystemProgram.transfer({
                    fromPubkey: buyer.publicKey,
                    toPubkey: buyer.publicKey,
                    lamports: 0n,
                }),
            ],
        }).compileToV0Message(),
    );
    const hash = messageHash(tx);
    tx.sign([buyer]);
    return { hash, b64: Buffer.from(tx.serialize()).toString('base64') };
};

const prismaError = (code: string) =>
    new RepoError(
        'repo',
        500,
        new Prisma.PrismaClientKnownRequestError(code, {
            code,
            clientVersion: 'test',
        }),
    );

const echoCreate = () =>
    jest.fn((p: { data: { signature: string } }) =>
        Promise.resolve({ ...PAYMENT, signature: p.data.signature }),
    );

const setup = ({
    quote = quoteRow(),
    create = echoCreate(),
    send = jest.fn().mockResolvedValue(SIGNATURE),
    update = jest.fn().mockResolvedValue(PAYMENT),
    status = null,
}: {
    quote?: Record<string, unknown> | null;
    create?: jest.Mock;
    send?: jest.Mock;
    update?: jest.Mock;
    status?: { err: unknown } | null;
} = {}) => {
    const getSignatureStatuses = jest
        .fn()
        .mockResolvedValue({ value: [status] });
    const sendRawTransaction = send;
    // Same behaviour as `send`, but its own record of calls.
    const sendMainnet = jest.fn(send.getMockImplementation());
    const paymentRepo = {
        create,
        update,
        findUnique: jest.fn().mockResolvedValue(PAYMENT),
    };
    const relayerService = {
        publicKey: jest.fn().mockReturnValue(relayer),
        cosign: jest
            .fn()
            .mockResolvedValue({ signature: RELAYER_SIG, raw: COSIGNED }),
    };
    const service = new PaymentsService(
        {
            findUnique: jest.fn().mockResolvedValue(quote),
        } as unknown as QuoteRepo,
        paymentRepo as unknown as PaymentRepo,
        {
            run: (op: (c: unknown) => Promise<unknown>) =>
                op({ sendRawTransaction, getSignatureStatuses }),
        } as unknown as DevnetConnection,
        {
            run: (op: (c: unknown) => Promise<unknown>) =>
                op({
                    sendRawTransaction: sendMainnet,
                    getSignatureStatuses,
                }),
        } as unknown as MainnetConnection,
        new SignedPayments(relayerService as unknown as RelayerService),
    );
    return {
        service,
        sendRawTransaction,
        sendMainnet,
        paymentRepo,
        relayerService,
        getSignatureStatuses,
    };
};

const submit = (service: PaymentsService, signedTransaction = signed()) =>
    service.submit(INTENT_ID, { quoteId: QUOTE_ID, signedTransaction });

/** Each network's quote row and a correctly signed transaction for it. */
const NETWORKS = [
    ['devnet', quoteRow, () => signed(), Network.DEVNET],
    ['mainnet', mainnetQuote, () => signedV0(), Network.MAINNET],
] as const;

describe('PaymentsService.submit', () => {
    it('records the PENDING payment under the signed transaction id, then broadcasts', async () => {
        const { service, sendRawTransaction, paymentRepo } = setup();
        const tx = signed();

        const row = await submit(service, tx);

        const signature = sigOf(tx, Network.DEVNET);
        expect(row).toEqual({ ...PAYMENT, signature });
        const [[{ data }]] = paymentRepo.create.mock.calls as [
            [{ data: unknown }],
        ];
        expect(data).toEqual({
            intentId: INTENT_ID,
            quoteId: QUOTE_ID,
            signature,
            payer: buyer.publicKey.toBase58(),
            inBaseUnits: 1_000n,
        });
        expect(paymentRepo.create.mock.invocationCallOrder[0]).toBeLessThan(
            sendRawTransaction.mock.invocationCallOrder[0],
        );
    });

    it('INV-2 rejects payment after quote expiry', async () => {
        const { service, sendRawTransaction } = setup({
            quote: quoteRow({ expiresAt: new Date(Date.now() - 1) }),
        });
        await expect(submit(service)).rejects.toMatchObject({
            code: PayErrorCode.QUOTE_EXPIRED,
        });
        expect(sendRawTransaction).not.toHaveBeenCalled();
    });

    it('refuses a second signed transaction while another holds the quote', async () => {
        const { service, sendRawTransaction, paymentRepo } = setup({
            quote: quoteRow({ payment: PAYMENT }),
        });
        await expect(submit(service)).rejects.toMatchObject({
            code: PayErrorCode.QUOTE_EXPIRED,
        });
        expect(sendRawTransaction).not.toHaveBeenCalled();
        expect(paymentRepo.create).not.toHaveBeenCalled();
    });

    it('returns a settled payment with its credit as a string, without broadcasting again', async () => {
        const payer = buyer.publicKey.toBase58();
        const settled = {
            ...PAYMENT,
            status: PaymentStatus.CONFIRMED,
            usdcDeltaMinor: 6_129_033n,
            payer,
        };
        const { service, sendRawTransaction } = setup({
            quote: quoteRow({ payment: settled }),
        });
        await expect(submit(service)).resolves.toEqual({
            ...settled,
            usdcDeltaMinor: '6129033',
        });
        expect(sendRawTransaction).not.toHaveBeenCalled();
    });

    it('returns the winner when the same transaction is submitted twice at once', async () => {
        const tx = signed();
        const winner = { ...PAYMENT, signature: sigOf(tx, Network.DEVNET) };
        const { service, sendRawTransaction, paymentRepo } = setup({
            create: jest.fn().mockRejectedValue(prismaError(UNIQUE_VIOLATION)),
            send: jest
                .fn()
                .mockRejectedValue(
                    new PayError(PayErrorCode.SIMULATION_FAILED),
                ),
        });
        paymentRepo.findUnique.mockResolvedValue(winner);

        // The loser resends, but its refusal never fails the winner's row.
        await expect(submit(service, tx)).rejects.toMatchObject({
            code: PayErrorCode.SIMULATION_FAILED,
        });
        expect(sendRawTransaction).toHaveBeenCalledTimes(1);
        expect(paymentRepo.update).not.toHaveBeenCalled();
    });

    it.each(NETWORKS)(
        '%s: a retry rebroadcasts, and "already processed" counts as sent',
        async (_name, row, make, network) => {
            const tx = make();
            const pending = { ...PAYMENT, signature: sigOf(tx, network) };
            const send = jest
                .fn()
                .mockRejectedValue(
                    new Error(
                        'Transaction simulation failed: This transaction has already been processed',
                    ),
                );
            const { service, paymentRepo } = setup({
                quote: row({ payment: pending }),
                send,
            });

            await expect(submit(service, tx)).resolves.toEqual(pending);
            expect(paymentRepo.create).not.toHaveBeenCalled();
        },
    );

    it.each(
        NETWORKS.flatMap((network) =>
            [
                PayErrorCode.RPC_UNAVAILABLE,
                PayErrorCode.RATE_LIMITED,
                PayErrorCode.QUOTE_EXPIRED,
            ].map((code) => [...network, code] as const),
        ),
    )(
        '%s: a broadcast that may have gone out (%#) leaves the row PENDING',
        async (_name, row, make, _network, code) => {
            const send = jest.fn().mockRejectedValue(new PayError(code));
            const { service, paymentRepo } = setup({ quote: row(), send });

            await expect(submit(service, make())).rejects.toMatchObject({
                code,
            });
            expect(paymentRepo.create).toHaveBeenCalledTimes(1);
            expect(paymentRepo.update).not.toHaveBeenCalled();
        },
    );

    it.each([
        PayErrorCode.SIMULATION_FAILED,
        PayErrorCode.INSUFFICIENT_BALANCE,
        PayErrorCode.VALIDATION,
    ])(
        'marks the row FAILED, only while PENDING, when the cluster refuses it: %s',
        async (code) => {
            const send = jest.fn().mockRejectedValue(new PayError(code));
            const { service, paymentRepo } = setup({ send });

            await expect(submit(service)).rejects.toMatchObject({ code });
            expect(paymentRepo.update).toHaveBeenCalledWith({
                where: { id: PAYMENT.id, status: PaymentStatus.PENDING },
                data: { status: PaymentStatus.FAILED },
            });
        },
    );

    it.each([PayErrorCode.SIMULATION_FAILED, PayErrorCode.QUOTE_EXPIRED])(
        'rebroadcast rejected (%s): the row stays PENDING, since the first send may have landed',
        async (code) => {
            const tx = signed();
            const pending = {
                ...PAYMENT,
                signature: sigOf(tx, Network.DEVNET),
            };
            const { service, paymentRepo } = setup({
                quote: quoteRow({ payment: pending }),
                send: jest.fn().mockRejectedValue(new PayError(code)),
            });

            await expect(submit(service, tx)).rejects.toMatchObject({ code });
            expect(paymentRepo.create).not.toHaveBeenCalled();
            expect(paymentRepo.update).not.toHaveBeenCalled();
        },
    );

    it('still reports the refusal when the verifier settled the row first', async () => {
        const { service } = setup({
            send: jest
                .fn()
                .mockRejectedValue(
                    new PayError(PayErrorCode.SIMULATION_FAILED),
                ),
            update: jest.fn().mockRejectedValue(prismaError(RECORD_NOT_FOUND)),
        });

        await expect(submit(service)).rejects.toMatchObject({
            code: PayErrorCode.SIMULATION_FAILED,
        });
    });

    it.each(NETWORKS)(
        '%s: refuses a transaction paid by a wallet other than the quote owner',
        async (_name, row, make) => {
            const { service, paymentRepo, sendRawTransaction, sendMainnet } =
                setup({
                    quote: row({
                        owner: Keypair.generate().publicKey.toBase58(),
                    }),
                });

            await expect(submit(service, make())).rejects.toMatchObject({
                code: PayErrorCode.VALIDATION,
            });
            expect(paymentRepo.create).not.toHaveBeenCalled();
            expect(sendRawTransaction).not.toHaveBeenCalled();
            expect(sendMainnet).not.toHaveBeenCalled();
        },
    );

    it.each(NETWORKS)(
        '%s: refuses an invoice that is no longer payable, before recording or sending',
        async (_name, row, make, network) => {
            const { service, paymentRepo, sendRawTransaction, sendMainnet } =
                setup({
                    quote: row({
                        intent: { network, status: IntentStatus.PAID },
                    }),
                });

            await expect(submit(service, make())).rejects.toMatchObject({
                code: PayErrorCode.INVOICE_NOT_PAYABLE,
            });
            expect(paymentRepo.create).not.toHaveBeenCalled();
            expect(sendRawTransaction).not.toHaveBeenCalled();
            expect(sendMainnet).not.toHaveBeenCalled();
        },
    );

    it.each([
        [
            'another blockhash',
            () =>
                signed({ blockhash: Keypair.generate().publicKey.toBase58() }),
        ],
        ['no quote reference', () => signed({ withReference: false })],
        ['no signature', () => signed({ sign: false })],
        [
            'bytes that are not a transaction',
            () => Buffer.from('nope').toString('base64'),
        ],
    ])('rejects a transaction with %s before broadcasting', async (_, make) => {
        const { service, sendRawTransaction } = setup();
        await expect(submit(service, make())).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
        expect(sendRawTransaction).not.toHaveBeenCalled();
    });

    it.each([
        ['unknown', null],
        ['belonging to another intent', quoteRow({ intentId: 'other' })],
    ])('rejects a quote %s', async (_, quote) => {
        const { service } = setup({ quote });
        await expect(submit(service)).rejects.toMatchObject({
            code: PayErrorCode.VALIDATION,
        });
    });

    describe('mainnet (v0)', () => {
        it('broadcasts a signed v0 transaction on mainnet only and records its payer', async () => {
            const { service, sendMainnet, sendRawTransaction, paymentRepo } =
                setup({ quote: mainnetQuote() });
            const tx = signedV0();

            await submit(service, tx);

            expect(sendMainnet).toHaveBeenCalledTimes(1);
            expect(sendRawTransaction).not.toHaveBeenCalled();
            expect(paymentRepo.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        payer: buyer.publicKey.toBase58(),
                        signature: sigOf(tx, Network.MAINNET),
                    }) as unknown,
                }),
            );
        });

        it('sponsored: records the relayer-signed id first, then broadcasts the co-signed bytes', async () => {
            const { hash, b64 } = sponsoredV0();
            const { service, sendMainnet, paymentRepo, relayerService } = setup(
                {
                    quote: mainnetQuote({
                        messageHash: hash,
                        relayerAllowanceLamports: 15_000n,
                    }),
                },
            );

            const row = await submit(service, b64);

            expect(relayerService.cosign).toHaveBeenCalledWith(
                Network.MAINNET,
                expect.any(VersionedTransaction),
                {
                    id: QUOTE_ID,
                    messageHash: hash,
                    owner: buyer.publicKey.toBase58(),
                    allowanceLamports: 15_000n,
                },
            );
            expect(row.signature).toBe(RELAYER_SIG);
            expect(paymentRepo.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        payer: buyer.publicKey.toBase58(),
                        signature: RELAYER_SIG,
                    }) as unknown,
                }),
            );
            expect(sendMainnet).toHaveBeenCalledWith(COSIGNED);
            expect(paymentRepo.create.mock.invocationCallOrder[0]).toBeLessThan(
                sendMainnet.mock.invocationCallOrder[0],
            );
        });

        it('sponsored retry after it landed: returns the payment without co-signing or sending', async () => {
            const { hash, b64 } = sponsoredV0();
            const pending = { ...PAYMENT, signature: RELAYER_SIG };
            const {
                service,
                sendMainnet,
                relayerService,
                getSignatureStatuses,
            } = setup({
                quote: mainnetQuote({ messageHash: hash, payment: pending }),
                status: { err: null },
            });

            await expect(submit(service, b64)).resolves.toEqual(pending);
            expect(getSignatureStatuses).toHaveBeenCalledWith([RELAYER_SIG]);
            expect(relayerService.cosign).not.toHaveBeenCalled();
            expect(sendMainnet).not.toHaveBeenCalled();
        });

        it('sponsored retry not yet seen by the cluster: co-signs and sends again on the same row', async () => {
            const { hash, b64 } = sponsoredV0();
            const pending = { ...PAYMENT, signature: RELAYER_SIG };
            const { service, sendMainnet, paymentRepo, relayerService } = setup(
                {
                    quote: mainnetQuote({
                        messageHash: hash,
                        payment: pending,
                    }),
                },
            );

            await expect(submit(service, b64)).resolves.toEqual(pending);
            expect(relayerService.cosign).toHaveBeenCalledTimes(1);
            expect(paymentRepo.create).not.toHaveBeenCalled();
            expect(sendMainnet).toHaveBeenCalledWith(COSIGNED);
        });

        it('sponsored: refuses a message other than the quoted one before the relayer signs', async () => {
            const { b64 } = sponsoredV0();
            const { service, sendMainnet, paymentRepo, relayerService } = setup(
                { quote: mainnetQuote({ messageHash: '0'.repeat(64) }) },
            );

            await expect(submit(service, b64)).rejects.toMatchObject({
                code: PayErrorCode.VALIDATION,
            });
            expect(relayerService.cosign).not.toHaveBeenCalled();
            expect(paymentRepo.create).not.toHaveBeenCalled();
            expect(sendMainnet).not.toHaveBeenCalled();
        });

        it.each([
            [
                'a different blockhash',
                () =>
                    signedV0({
                        blockhash: Keypair.generate().publicKey.toBase58(),
                    }),
            ],
            ['no quote reference', () => signedV0({ withReference: false })],
            ['a corrupt payer signature', corruptV0],
            ['a legacy transaction', () => signed()],
            [
                'bytes that are not a transaction',
                () => Buffer.from('junk').toString('base64'),
            ],
        ])(
            'rejects %s as VALIDATION without broadcasting',
            async (_label, tx) => {
                const { service, sendMainnet, paymentRepo } = setup({
                    quote: mainnetQuote(),
                });

                await expect(submit(service, tx())).rejects.toMatchObject({
                    code: PayErrorCode.VALIDATION,
                });
                expect(paymentRepo.create).not.toHaveBeenCalled();
                expect(sendMainnet).not.toHaveBeenCalled();
            },
        );
    });
});
