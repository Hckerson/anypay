import { ApiProperty } from '@nestjs/swagger';
import { FiatCurrency } from '../../../../../generated/prisma/enums';

export class InvoiceLimitDto {
    @ApiProperty({ enum: FiatCurrency })
    fiatCurrency: FiatCurrency;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Smallest invoice, in fiat minor units',
    })
    minMinor: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Largest invoice, in fiat minor units',
    })
    maxMinor: string;
}

export class InvoiceLimitsResponseDto {
    @ApiProperty({ type: InvoiceLimitDto, isArray: true })
    limits: InvoiceLimitDto[];
}
