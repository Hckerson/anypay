import { Test } from '@nestjs/testing';
import { RequestMethod } from '@nestjs/common';
import { METHOD_METADATA } from '@nestjs/common/constants';
import {
    FiatCurrency,
    IntentStatus,
    Network,
    PaymentStatus,
} from '../../../../generated/prisma/enums';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { FX_RATE_SCALE } from '../../../common/enums/money';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { ReceiptsController } from './receipts.controller';
import { ReceiptsService } from './receipts.service';

const PAID_AT = new Date('2026-12-05T12:00:00Z');

const row = (paid: boolean) => ({
    id: 'int_1',
    status: paid ? IntentStatus.PAID : IntentStatus.OPEN,
    network: Network.DEVNET,
    fiatCurrency: FiatCurrency.NGN,
    fiatMinor: 2_500_000n,
    fxRateScaled: 1_550_000_000n,
    usdcTargetMinor: 16_129_033n,
    usdcReceivedMinor: paid ? 16_200_000n : 0n,
    paidAt: paid ? PAID_AT : null,
    receipt: paid ? { overpayMinor: 70_967n } : null,
    payments: [
        {
            status: paid ? PaymentStatus.CONFIRMED : PaymentStatus.PENDING,
            signature: paid ? 'sig_1' : null,
            usdcDeltaMinor: paid ? 16_200_000n : null,
            inBaseUnits: paid ? 16_200_000n : null,
            quote: {
                mint: 'USDC_MINT',
                symbol: 'USDC',
                decimals: 6,
                inBaseUnits: 16_200_000n,
            },
        },
    ],
});

const serviceWith = async (found: ReturnType<typeof row> | null) => {
    const moduleRef = await Test.createTestingModule({
        providers: [
            ReceiptsService,
            {
                provide: InvoiceRepo,
                useValue: { findUnique: jest.fn().mockResolvedValue(found) },
            },
        ],
    }).compile();
    return moduleRef.get(ReceiptsService);
};

describe('ReceiptsService.findOne', () => {
    it('answers NOT_FOUND for an unknown intent', async () => {
        const error: unknown = await (
            await serviceWith(null)
        )
            .findOne('missing')
            .catch((e: unknown) => e);
        expect(error).toBeInstanceOf(PayError);
        expect((error as PayError).code).toBe(PayErrorCode.NOT_FOUND);
    });

    it('before PAID returns the same shape with status and no receipt fields', async () => {
        const receipt = await (await serviceWith(row(false))).findOne('int_1');

        expect(receipt).toMatchObject({
            status: IntentStatus.OPEN,
            usdcReceivedMinor: '0',
            overpayMinor: null,
            verifiedAt: null,
        });
        expect(receipt.payments[0]).toEqual({
            mint: 'USDC_MINT',
            symbol: 'USDC',
            decimals: 6,
            inBaseUnits: '16200000',
            usdcDeltaMinor: null,
            signature: null,
            status: PaymentStatus.PENDING,
        });
    });

    it('once PAID returns amounts as strings, the overpay and the verification time', async () => {
        const receipt = await (await serviceWith(row(true))).findOne('int_1');

        expect(receipt).toMatchObject({
            status: IntentStatus.PAID,
            fiatMinor: '2500000',
            fxRateScaled: '1550000000',
            fxRateScale: FX_RATE_SCALE,
            usdcTargetMinor: '16129033',
            usdcReceivedMinor: '16200000',
            overpayMinor: '70967',
            verifiedAt: PAID_AT,
        });
    });
});

describe('ReceiptsController', () => {
    it('INV-4 no controller changes status', () => {
        const proto = ReceiptsController.prototype as unknown as Record<
            string,
            unknown
        >;
        const routes = Object.getOwnPropertyNames(proto)
            .filter((name) => name !== 'constructor')
            .map(
                (name) =>
                    Reflect.getMetadata(
                        METHOD_METADATA,
                        proto[name] as object,
                    ) as unknown,
            );

        expect(routes.length).toBeGreaterThan(0);
        expect(routes.every((method) => method === RequestMethod.GET)).toBe(
            true,
        );
    });
});
