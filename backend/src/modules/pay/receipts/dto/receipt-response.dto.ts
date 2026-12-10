import { ApiProperty } from '@nestjs/swagger';
import { Prisma } from '../../../../../generated/prisma/client';
import {
    FiatCurrency,
    IntentStatus,
    Network,
    PaymentStatus,
} from '../../../../../generated/prisma/enums';

export class ReceiptPaymentDto {
    @ApiProperty()
    mint: string;

    @ApiProperty({
        type: String,
        nullable: true,
        description: 'Token symbol at quote time; null on older payments',
    })
    symbol: string | null;

    @ApiProperty({ type: 'integer', description: 'Decimals of inBaseUnits' })
    decimals: number;

    @ApiProperty({
        type: String,
        format: 'int64',
        description:
            'Token base units received once verified, quoted amount before',
    })
    inBaseUnits: string;

    @ApiProperty({ type: String, format: 'int64', nullable: true })
    usdcDeltaMinor: string | null;

    @ApiProperty({ type: String, nullable: true })
    signature: string | null;

    @ApiProperty({ enum: PaymentStatus })
    status: PaymentStatus;
}

export class ReceiptResponseDto {
    @ApiProperty({ format: 'uuid', description: 'The intent id' })
    id: string;

    @ApiProperty({ enum: IntentStatus })
    status: IntentStatus;

    @ApiProperty({ enum: Network })
    network: Network;

    @ApiProperty({ enum: FiatCurrency })
    fiatCurrency: FiatCurrency;

    @ApiProperty({ type: String, format: 'int64' })
    fiatMinor: string;

    @ApiProperty({ type: String, format: 'int64' })
    fxRateScaled: string;

    @ApiProperty({
        type: 'integer',
        description: 'fxRateScaled is fiat units per USDC times 10^fxRateScale',
    })
    fxRateScale: number;

    @ApiProperty({ type: String, format: 'int64' })
    usdcTargetMinor: string;

    @ApiProperty({ type: String, format: 'int64' })
    usdcReceivedMinor: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        nullable: true,
        description: 'Set once PAID',
    })
    overpayMinor: string | null;

    @ApiProperty({
        type: String,
        format: 'date-time',
        nullable: true,
        description: 'Set once PAID',
    })
    verifiedAt: string | null;

    @ApiProperty({ type: ReceiptPaymentDto, isArray: true })
    payments: ReceiptPaymentDto[];
}

export const receiptSelect = {
    id: true,
    status: true,
    network: true,
    fiatCurrency: true,
    fiatMinor: true,
    fxRateScaled: true,
    usdcTargetMinor: true,
    usdcReceivedMinor: true,
    paidAt: true,
    receipt: { select: { overpayMinor: true } },
    payments: {
        select: {
            status: true,
            signature: true,
            usdcDeltaMinor: true,
            inBaseUnits: true,
            quote: {
                select: {
                    mint: true,
                    symbol: true,
                    decimals: true,
                    inBaseUnits: true,
                },
            },
        },
        orderBy: { submittedAt: 'asc' },
    },
} as const satisfies Prisma.PaymentIntentSelect;

export type ReceiptRow = Prisma.PaymentIntentGetPayload<{
    select: typeof receiptSelect;
}>;

export type ReceiptResponse = Omit<ReceiptResponseDto, 'verifiedAt'> & {
    verifiedAt: Date | null;
};
