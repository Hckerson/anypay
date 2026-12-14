import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    ArrayMaxSize,
    ArrayMinSize,
    IsArray,
    IsBoolean,
    IsOptional,
    IsString,
    Matches,
    ValidateNested,
} from 'class-validator';
import { MIX_MAX_LEGS } from '../../../../common/enums/checkout';
import { POSITIVE_INTEGER } from '../../../../common/enums/money';

const SPONSORED_DESCRIPTION =
    "AnyPay's relayer pays the network fee and any new account's rent; the buyer repays it in USDC inside the same transaction (no SOL needed)";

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

    @ApiPropertyOptional({
        default: false,
        description: SPONSORED_DESCRIPTION,
    })
    @IsOptional()
    @IsBoolean()
    sponsored?: boolean;
}

export class QuoteLegDto {
    @ApiProperty({ description: 'Token mint this leg pays with' })
    @IsString()
    mint: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description:
            'USDC minor units of the bill this leg settles (any reimbursement is added on top)',
    })
    @Matches(POSITIVE_INTEGER)
    outUsdcMinor: string;
}

export class CreateQuoteBatchDto {
    @ApiProperty({ description: 'Base58 wallet that will sign every leg' })
    @IsString()
    owner: string;

    @ApiProperty({
        type: [QuoteLegDto],
        description: `1 to ${MIX_MAX_LEGS} legs, distinct mints, together at most the remaining amount`,
    })
    @IsArray()
    @ArrayMinSize(1)
    @ArrayMaxSize(MIX_MAX_LEGS)
    @ValidateNested({ each: true })
    @Type(() => QuoteLegDto)
    legs: QuoteLegDto[];

    @ApiPropertyOptional({ default: false, description: SPONSORED_DESCRIPTION })
    @IsOptional()
    @IsBoolean()
    sponsored?: boolean;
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

    @ApiProperty({ description: 'Network fee covered by AnyPay' })
    sponsored: boolean;

    @ApiProperty({
        type: String,
        format: 'int64',
        nullable: true,
        description:
            "USDC minor units repaying AnyPay's fee and rent, included in what the buyer sends; null when the buyer pays the fee",
    })
    reimbursementUsdcMinor: string | null;

    @ApiProperty({
        description:
            'This transaction creates a USDC account the other legs of a sponsored batch rely on: submit it first and wait for confirmation before the rest',
    })
    createsAccounts: boolean;

    @ApiProperty({
        type: String,
        format: 'int64',
        nullable: true,
        description:
            'Lamports of rent the buyer pays in this transaction for token accounts it creates that don\'t exist yet (in a batch, an account several legs create is counted on the first leg only); "0" when none; null when sponsored (the relayer funds rent and reimbursementUsdcMinor already includes it)',
    })
    rentLamports: string | null;
}

export class QuoteBatchResponseDto {
    @ApiProperty({
        type: [QuoteResponseDto],
        description:
            "One quote per leg, in the request's order: separate transactions the wallet signs together (signAllTransactions), each submitted to /payments",
    })
    quotes: QuoteResponseDto[];
}
