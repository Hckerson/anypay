import { ApiProperty } from '@nestjs/swagger';
import { IntentStatus } from '../../../../../generated/prisma/enums';
import { PaymentResponseDto } from './payment.dto';

export class StatusResponseDto {
    @ApiProperty({ enum: IntentStatus })
    status: IntentStatus;

    @ApiProperty({ type: String, format: 'int64' })
    usdcTargetMinor: string;

    @ApiProperty({ type: String, format: 'int64' })
    usdcReceivedMinor: string;

    @ApiProperty({ type: String, format: 'int64' })
    remainingMinor: string;

    @ApiProperty({ type: [PaymentResponseDto] })
    payments: PaymentResponseDto[];
}
