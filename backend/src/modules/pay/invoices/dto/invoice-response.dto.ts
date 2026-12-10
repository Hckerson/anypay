import { ApiProperty } from '@nestjs/swagger';
import { Prisma } from '../../../../../generated/prisma/client';
import {
    FiatCurrency,
    IntentStatus,
    Network,
} from '../../../../../generated/prisma/enums';

export class InvoiceResponseDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty({ enum: IntentStatus })
    status: IntentStatus;

    @ApiProperty({ enum: Network })
    network: Network;

    @ApiProperty({ enum: FiatCurrency })
    fiatCurrency: FiatCurrency;

    @ApiProperty({ type: String, format: 'int64' })
    fiatMinor: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Fiat units per 1 USDC, scaled 1e6, at creation',
    })
    fxRateScaled: string;

    @ApiProperty({ type: String, format: 'int64' })
    usdcTargetMinor: string;

    @ApiProperty({ type: String, format: 'int64' })
    usdcReceivedMinor: string;

    @ApiProperty()
    destination: string;

    @ApiProperty({ type: String, nullable: true })
    note: string | null;

    @ApiProperty({ description: 'Base58 Solana Pay reference' })
    reference: string;

    @ApiProperty({ format: 'date-time' })
    createdAt: string;

    @ApiProperty({ type: String, format: 'date-time', nullable: true })
    paidAt: string | null;

    @ApiProperty({ example: '/pay/3f2b…' })
    checkoutPath: string;

    @ApiProperty({ example: '/receipt/3f2b…' })
    receiptPath: string;
}

export const invoiceSelect = {
    id: true,
    status: true,
    network: true,
    fiatCurrency: true,
    fiatMinor: true,
    fxRateScaled: true,
    usdcTargetMinor: true,
    usdcReceivedMinor: true,
    destination: true,
    note: true,
    reference: true,
    createdAt: true,
    paidAt: true,
} as const satisfies Record<
    Exclude<keyof InvoiceResponseDto, 'checkoutPath' | 'receiptPath'>,
    true
>;

export type InvoiceRow = Prisma.PaymentIntentGetPayload<{
    select: typeof invoiceSelect;
}>;

type BigIntField =
    'fiatMinor' | 'fxRateScaled' | 'usdcTargetMinor' | 'usdcReceivedMinor';

export type InvoiceResponse = Omit<InvoiceRow, BigIntField> &
    Record<BigIntField, string> &
    Pick<InvoiceResponseDto, 'checkoutPath' | 'receiptPath'>;
