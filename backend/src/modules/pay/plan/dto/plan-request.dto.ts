import { ApiProperty } from '@nestjs/swagger';
import {
    IsBoolean,
    IsEnum,
    IsOptional,
    IsString,
    Matches,
} from 'class-validator';
import { FiatCurrency } from '../../../../../generated/prisma/enums';
import { POSITIVE_INTEGER } from '../../../../common/enums/money';

const SPONSORED_DESCRIPTION =
    'Plan legs the relayer pays the fee for; each leg then repays it in USDC (no SOL needed)';

export class PlanRequestDto {
    @ApiProperty({ description: 'Base58 wallet the buyer connected' })
    @IsString()
    owner: string;

    @ApiProperty({ required: false, description: SPONSORED_DESCRIPTION })
    @IsOptional()
    @IsBoolean()
    sponsored?: boolean;
}

export class PreviewPlanRequestDto {
    @ApiProperty({
        description: 'Any base58 mainnet wallet; read-only, nothing is signed',
    })
    @IsString()
    address: string;

    @ApiProperty({ enum: FiatCurrency, example: FiatCurrency.NGN })
    @IsEnum(FiatCurrency)
    fiatCurrency: FiatCurrency;

    @ApiProperty({
        type: String,
        format: 'int64',
        example: '2500000',
        description: 'Bill in fiat minor units (kobo, cents)',
    })
    @Matches(POSITIVE_INTEGER)
    fiatMinor: string;

    @ApiProperty({ required: false, description: SPONSORED_DESCRIPTION })
    @IsOptional()
    @IsBoolean()
    sponsored?: boolean;
}
