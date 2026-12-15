import { ApiProperty } from '@nestjs/swagger';
import { IsBase64, IsUUID } from 'class-validator';
import { Prisma } from '../../../../../generated/prisma/client';
import { PaymentStatus } from '../../../../../generated/prisma/enums';

export class SubmitPaymentDto {
    @ApiProperty({ format: 'uuid' })
    @IsUUID()
    quoteId: string;

    @ApiProperty({
        format: 'byte',
        description: 'Base64 transaction signed by the wallet',
    })
    @IsBase64()
    signedTransaction: string;
}

export class PaymentResponseDto {
    @ApiProperty({ format: 'uuid' })
    id: string;

    @ApiProperty({ enum: PaymentStatus })
    status: PaymentStatus;

    @ApiProperty({ type: String, nullable: true })
    signature: string | null;

    @ApiProperty({ format: 'date-time' })
    submittedAt: Date;

    @ApiProperty({
        type: String,
        format: 'int64',
        nullable: true,
        description:
            'USDC minor units this payment credited; set once verified',
    })
    usdcDeltaMinor: string | null;

    @ApiProperty({
        type: String,
        nullable: true,
        description: 'Wallet address that signed the payment (public on-chain)',
    })
    payer: string | null;
}

export const paymentSelect = {
    id: true,
    status: true,
    signature: true,
    submittedAt: true,
    usdcDeltaMinor: true,
    payer: true,
} as const satisfies Record<keyof PaymentResponseDto, true>;

export type PaymentRow = Prisma.PaymentGetPayload<{
    select: typeof paymentSelect;
}>;

/** BigInt does not serialise to JSON, so minor units leave as strings. */
export const toPaymentResponse = (row: PaymentRow): PaymentResponseDto => ({
    ...row,
    usdcDeltaMinor: row.usdcDeltaMinor?.toString() ?? null,
});
