import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PayErrorCode } from '../enums/pay';

export class ApiErrorDto {
    @ApiProperty({ type: 'integer' })
    statusCode: number;

    @ApiProperty()
    message: string;

    @ApiProperty()
    error: string;

    @ApiProperty({ format: 'date-time' })
    timestamp: string;

    @ApiPropertyOptional({ enum: PayErrorCode, enumName: 'PayErrorCode' })
    code?: PayErrorCode;

    @ApiPropertyOptional({
        type: 'integer',
        description: 'Seconds to wait before retrying',
    })
    retryAfter?: number;
}
