import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PayErrorCode } from '../enums/pay';
import { FieldErrorDto } from './field-error.dto';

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

    @ApiPropertyOptional({
        type: FieldErrorDto,
        isArray: true,
        description: 'VALIDATION only: each request field that failed',
    })
    fields?: FieldErrorDto[];
}
