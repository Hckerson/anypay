import { ApiProperty } from '@nestjs/swagger';
import {
    IsEnum,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
} from 'class-validator';
import { FiatCurrency, Network } from '../../../../../generated/prisma/enums';
import { INVOICE_NOTE_MAX_LENGTH } from '../../../../common/enums/pay';
import { POSITIVE_INTEGER } from '../../../../common/enums/money';

export class CreateInvoiceDto {
    @ApiProperty({ enum: FiatCurrency, example: FiatCurrency.NGN })
    @IsEnum(FiatCurrency)
    fiatCurrency: FiatCurrency;

    @ApiProperty({
        type: String,
        format: 'int64',
        example: '2500000',
        description: 'Amount in fiat minor units (kobo, cents)',
    })
    @Matches(POSITIVE_INTEGER)
    fiatMinor: string;

    @ApiProperty({ description: 'Base58 Solana wallet that receives USDC' })
    @IsString()
    destination: string;

    @ApiProperty({ required: false, maxLength: INVOICE_NOTE_MAX_LENGTH })
    @IsOptional()
    @IsString()
    @MaxLength(INVOICE_NOTE_MAX_LENGTH)
    note?: string;

    @ApiProperty({ enum: Network, example: Network.DEVNET })
    @IsEnum(Network)
    network: Network;
}
