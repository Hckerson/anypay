import { ApiProperty } from '@nestjs/swagger';
import { FiatCurrency } from '../../../../../generated/prisma/enums';

export class FxRateDto {
    @ApiProperty({ enum: FiatCurrency })
    currency: FiatCurrency;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Fiat units per 1 USDC, scaled by 10^scale',
    })
    fxRateScaled: string;

    @ApiProperty({ description: 'Minor-unit digits of the currency' })
    decimals: number;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Smallest invoice, minor units',
    })
    minMinor: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Largest invoice, minor units',
    })
    maxMinor: string;
}

export class FxResponseDto {
    @ApiProperty({ type: [FxRateDto] })
    rates: FxRateDto[];

    @ApiProperty({ description: 'Decimal places of fxRateScaled', example: 6 })
    scale: number;

    @ApiProperty({ format: 'date-time' })
    quotedAt: Date;

    @ApiProperty({ example: 'CoinGecko API' })
    source: string;
}
