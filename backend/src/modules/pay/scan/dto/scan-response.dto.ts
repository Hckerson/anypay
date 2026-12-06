import { ApiProperty } from '@nestjs/swagger';
import { Network } from '../../../../../generated/prisma/enums';
import { ExcludedReason, SafetyLevel } from '../../../../common/enums/market';
import { SafetyReasonDto } from './safety.dto';

export class TokenOptionDto {
    @ApiProperty()
    mint: string;

    @ApiProperty({ type: String, nullable: true })
    symbol: string | null;

    @ApiProperty({ type: String, nullable: true })
    name: string | null;

    @ApiProperty({ type: String, nullable: true })
    logoUrl: string | null;

    @ApiProperty()
    decimals: number;

    @ApiProperty({ type: String, format: 'int64' })
    balanceBaseUnits: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'USD per whole token, scaled 1e12',
    })
    priceUsdScaled: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Balance value in USD, 6 decimals',
    })
    valueUsdMicro: string;

    @ApiProperty({
        type: Number,
        nullable: true,
        description: '24 h price change, basis points',
    })
    change24hBps: number | null;

    @ApiProperty({
        description: 'Balance is worth at least the amount still owed',
    })
    covers: boolean;

    @ApiProperty({
        enum: SafetyLevel,
        nullable: true,
        description:
            'null = not checked yet; fetch GET /tokens/{mint}/safety on expand',
    })
    safety: SafetyLevel | null;

    @ApiProperty({ type: [SafetyReasonDto] })
    reasons: SafetyReasonDto[];

    @ApiProperty({
        type: Number,
        nullable: true,
        description:
            'Routed cost over the bill, basis points; null = not checked yet',
    })
    premiumBps: number | null;
}

export class ExcludedTokenDto {
    @ApiProperty()
    mint: string;

    @ApiProperty({ type: String, nullable: true })
    symbol: string | null;

    @ApiProperty({ type: String, nullable: true })
    name: string | null;

    @ApiProperty({ type: String, format: 'int64' })
    balanceBaseUnits: string;

    @ApiProperty()
    decimals: number;

    @ApiProperty({ enum: ExcludedReason })
    reason: ExcludedReason;

    @ApiProperty({ example: 'No price' })
    reasonText: string;
}

export class ScanResponseDto {
    @ApiProperty({ enum: Network })
    network: Network;

    @ApiProperty({ type: String, format: 'int64' })
    remainingUsdcMinor: string;

    @ApiProperty({
        type: [TokenOptionDto],
        description: 'Server-ranked; never re-rank on the client',
    })
    options: TokenOptionDto[];

    @ApiProperty({ type: [ExcludedTokenDto] })
    excluded: ExcludedTokenDto[];

    @ApiProperty({
        type: Number,
        nullable: true,
        description: 'Index of the option to pre-focus',
    })
    suggestedIndex: number | null;

    @ApiProperty({ format: 'date-time' })
    scannedAt: Date;

    @ApiProperty({ example: 'CoinGecko API' })
    source: string;
}

export class PreviewResponseDto {
    @ApiProperty()
    address: string;

    @ApiProperty({
        type: [TokenOptionDto],
        description: 'Largest value first; covers is always false',
    })
    tokens: TokenOptionDto[];

    @ApiProperty({ type: [ExcludedTokenDto] })
    excluded: ExcludedTokenDto[];

    @ApiProperty({ type: String, format: 'int64' })
    totalValueUsdMicro: string;

    @ApiProperty({ format: 'date-time' })
    scannedAt: Date;

    @ApiProperty({ example: 'CoinGecko API' })
    source: string;
}
