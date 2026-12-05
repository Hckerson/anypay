import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateQuoteDto {
    @ApiProperty({ description: 'Base58 wallet that will sign and pay' })
    @IsString()
    owner: string;

    @ApiProperty({
        description:
            'Token mint to pay with; on devnet only native SOL (wrapped SOL mint) or devnet USDC',
    })
    @IsString()
    mint: string;
}

export class QuoteResponseDto {
    @ApiProperty({ format: 'uuid' })
    quoteId: string;

    @ApiProperty()
    mint: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Amount the buyer sends, in the token base units',
    })
    inBaseUnits: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'USDC minor units this quote settles',
    })
    outUsdcMinor: string;

    @ApiProperty({ format: 'date-time' })
    expiresAt: Date;

    @ApiProperty({
        format: 'byte',
        description: 'Base64 unsigned transaction for the wallet to sign',
    })
    transaction: string;
}
