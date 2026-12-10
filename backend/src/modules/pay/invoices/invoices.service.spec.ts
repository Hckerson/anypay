import { Test } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Keypair, PublicKey } from '@solana/web3.js';
import { Prisma } from '../../../../generated/prisma/client';
import { FiatCurrency, Network } from '../../../../generated/prisma/enums';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { RepoError } from '../../../common/errors/repo.error';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { UNIQUE_VIOLATION } from '../../../common/enums/prisma';
import { FieldErrorReason } from '../../../common/enums/validation';
import {
    FIAT_DECIMALS,
    INVOICE_MAX_MINOR,
    INVOICE_MIN_MINOR,
} from '../../../common/enums/money';
import { fiatToUsdcMinor } from '../../../lib/money';
import { MARKET_SERVICE } from '../market/market.port';
import { InvoicesService } from './invoices.service';
import type { CreateInvoiceDto } from './dto';

const KEY = '7c1f4c5e-2f43-4b8e-9d1a-3c5b2e6f7a80';
const NGN_PER_USDC = 1_550_000_000n; // ₦1,550 per USDC, scaled 1e6
const FX = {
    NGN: NGN_PER_USDC,
    USD: 1_000_000n,
    EUR: 1_080_000n,
    GBP: 790_000n,
};

const [PROGRAM_ADDRESS] = PublicKey.findProgramAddressSync(
    [Buffer.from('anypay')],
    Keypair.generate().publicKey,
);

const DTO: CreateInvoiceDto = {
    fiatCurrency: FiatCurrency.NGN,
    fiatMinor: '2500000',
    destination: Keypair.generate().publicKey.toBase58(),
    network: Network.DEVNET,
};

const row = (data: Record<string, unknown>) => ({
    id: 'a0e5d0c8-0000-4000-8000-000000000001',
    status: 'OPEN',
    usdcReceivedMinor: 0n,
    note: null,
    createdAt: new Date(),
    paidAt: null,
    ...data,
});

type RepoMock = Partial<Record<keyof InvoiceRepo, jest.Mock>>;

const serviceWith = async ({
    repo = {},
    fxRates = jest.fn().mockResolvedValue(FX),
    liveEnabled = false,
}: {
    repo?: RepoMock;
    fxRates?: jest.Mock;
    liveEnabled?: boolean;
}) => {
    const moduleRef = await Test.createTestingModule({
        providers: [
            InvoicesService,
            {
                provide: InvoiceRepo,
                useValue: {
                    findUnique: jest.fn().mockResolvedValue(null),
                    create: jest.fn((p: { data: Record<string, unknown> }) =>
                        Promise.resolve(row(p.data)),
                    ),
                    ...repo,
                },
            },
            { provide: MARKET_SERVICE, useValue: { fxRates } },
            {
                provide: ConfigService,
                useValue: {
                    getOrThrow: jest.fn().mockReturnValue(liveEnabled),
                },
            },
        ],
    }).compile();
    return moduleRef.get(InvoicesService);
};

const rejectsWith = async (promise: Promise<unknown>, code: PayErrorCode) => {
    const error: unknown = await promise.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(PayError);
    expect((error as PayError).code).toBe(code);
};

describe('InvoicesService.create', () => {
    it('replays the existing intent for a repeated Idempotency-Key, without a second row', async () => {
        const existing = row({
            ...DTO,
            fiatMinor: 2_500_000n,
            fxRateScaled: NGN_PER_USDC,
            usdcTargetMinor: 16_129_033n,
            reference: 'ref',
        });
        const create = jest.fn();
        const fxRates = jest.fn();
        const service = await serviceWith({
            repo: { findUnique: jest.fn().mockResolvedValue(existing), create },
            fxRates,
        });

        const invoice = await service.create(KEY, DTO);

        expect(invoice.id).toBe(existing.id);
        expect(create).not.toHaveBeenCalled();
        expect(fxRates).not.toHaveBeenCalled();
    });

    it('returns the winner when a concurrent request with the same key inserts first', async () => {
        const winner = row({
            ...DTO,
            fiatMinor: 2_500_000n,
            fxRateScaled: NGN_PER_USDC,
            usdcTargetMinor: 16_129_033n,
            reference: 'ref',
        });
        const findUnique = jest
            .fn()
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(winner);
        const create = jest.fn().mockRejectedValue(
            new RepoError(
                'Failed',
                HttpStatus.INTERNAL_SERVER_ERROR,
                new Prisma.PrismaClientKnownRequestError('Prisma', {
                    code: UNIQUE_VIOLATION,
                    clientVersion: 'test',
                }),
            ),
        );
        const service = await serviceWith({ repo: { findUnique, create } });

        await expect(service.create(KEY, DTO)).resolves.toMatchObject({
            id: winner.id,
        });
    });

    it.each([
        ['below the minimum', INVOICE_MIN_MINOR.NGN - 1n],
        ['above the maximum', INVOICE_MAX_MINOR.NGN + 1n],
    ])('rejects an amount %s', async (_, fiatMinor) => {
        const service = await serviceWith({});
        await rejectsWith(
            service.create(KEY, { ...DTO, fiatMinor: fiatMinor.toString() }),
            PayErrorCode.VALIDATION,
        );
    });

    it('blocks MAINNET while LIVE_ENABLED is false', async () => {
        const service = await serviceWith({ liveEnabled: false });
        await rejectsWith(
            service.create(KEY, { ...DTO, network: Network.MAINNET }),
            PayErrorCode.VALIDATION,
        );
    });

    it('allows MAINNET once LIVE_ENABLED is true', async () => {
        const service = await serviceWith({ liveEnabled: true });
        await expect(
            service.create(KEY, { ...DTO, network: Network.MAINNET }),
        ).resolves.toMatchObject({ network: Network.MAINNET });
    });

    it.each([
        ['not base58', 'not-a-wallet'],
        ['off-curve (a program-derived address)', PROGRAM_ADDRESS.toBase58()],
    ])('rejects a destination that is %s', async (_, destination) => {
        const service = await serviceWith({});
        await rejectsWith(
            service.create(KEY, { ...DTO, destination }),
            PayErrorCode.VALIDATION,
        );
    });

    it('names every failing field at once, so the form can mark each', async () => {
        const service = await serviceWith({ liveEnabled: false });
        const error = (await service
            .create(KEY, {
                ...DTO,
                fiatMinor: (INVOICE_MAX_MINOR.NGN + 1n).toString(),
                destination: 'not-a-wallet',
                network: Network.MAINNET,
            })
            .catch((e: unknown) => e)) as PayError;

        expect(error.code).toBe(PayErrorCode.VALIDATION);
        expect(error.fields).toEqual([
            { field: 'fiatMinor', reason: FieldErrorReason.ABOVE_MAX },
            { field: 'destination', reason: FieldErrorReason.INVALID_ADDRESS },
            { field: 'network', reason: FieldErrorReason.NETWORK_DISABLED },
        ]);
    });

    it('refuses with PRICE_UNAVAILABLE when the market fails, never inventing a rate', async () => {
        const create = jest.fn();
        const service = await serviceWith({
            repo: { create },
            fxRates: jest.fn().mockRejectedValue(new Error('CoinGecko down')),
        });

        await rejectsWith(
            service.create(KEY, DTO),
            PayErrorCode.PRICE_UNAVAILABLE,
        );
        expect(create).not.toHaveBeenCalled();
    });

    it('refuses with PRICE_UNAVAILABLE when the currency has no rate', async () => {
        const service = await serviceWith({
            fxRates: jest.fn().mockResolvedValue({ ...FX, NGN: undefined }),
        });
        await rejectsWith(
            service.create(KEY, DTO),
            PayErrorCode.PRICE_UNAVAILABLE,
        );
    });

    it('stores the USDC target from fiatToUsdcMinor and a fresh reference', async () => {
        const create = jest.fn((p: { data: Record<string, unknown> }) =>
            Promise.resolve(row(p.data)),
        );
        const service = await serviceWith({ repo: { create } });

        const invoice = await service.create(KEY, DTO);

        const expected = fiatToUsdcMinor(
            2_500_000n,
            FIAT_DECIMALS.NGN,
            NGN_PER_USDC,
        );
        const [[{ data }]] = create.mock.calls;
        expect(data).toMatchObject({
            idempotencyKey: KEY,
            fiatMinor: 2_500_000n,
            fxRateScaled: NGN_PER_USDC,
            usdcTargetMinor: expected,
        });
        expect(invoice).toMatchObject({
            usdcTargetMinor: expected.toString(),
            checkoutPath: `/pay/${invoice.id}`,
            receiptPath: `/receipt/${invoice.id}`,
        });
        expect(invoice.reference).toEqual(data.reference);
    });
});

describe('InvoicesService.findPublic', () => {
    it('answers NOT_FOUND for an unknown invoice', async () => {
        const service = await serviceWith({});
        await rejectsWith(
            service.findPublic('missing'),
            PayErrorCode.NOT_FOUND,
        );
    });
});

describe('InvoicesService.limits', () => {
    it('publishes the min and max of every currency as strings', async () => {
        const { limits } = (await serviceWith({})).limits();

        expect(limits).toHaveLength(Object.values(FiatCurrency).length);
        expect(limits).toContainEqual({
            fiatCurrency: FiatCurrency.NGN,
            minMinor: INVOICE_MIN_MINOR.NGN.toString(),
            maxMinor: INVOICE_MAX_MINOR.NGN.toString(),
        });
    });
});
