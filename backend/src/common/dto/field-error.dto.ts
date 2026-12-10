import { ApiProperty } from '@nestjs/swagger';
import { FieldErrorReason } from '../enums/validation';

export class FieldErrorDto {
    @ApiProperty({
        description: 'Request property that failed; nested paths use dots',
        example: 'fiatMinor',
    })
    field: string;

    @ApiProperty({ enum: FieldErrorReason, enumName: 'FieldErrorReason' })
    reason: FieldErrorReason;
}
