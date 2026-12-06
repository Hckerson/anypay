import { ApiProperty } from '@nestjs/swagger';
import { SafetyLevel, SafetyReasonCode } from '../../../../common/enums/market';

export class SafetyReasonDto {
    @ApiProperty({ enum: SafetyReasonCode })
    code: SafetyReasonCode;

    @ApiProperty({ description: 'The rule in plain words' })
    text: string;

    @ApiProperty({
        type: String,
        nullable: true,
        description: 'What was measured, ready to show ("72.4%", "$4,210")',
    })
    measured: string | null;
}

export class TokenSafetyResponseDto {
    @ApiProperty()
    mint: string;

    @ApiProperty({ type: String, nullable: true })
    symbol: string | null;

    @ApiProperty({ type: String, nullable: true })
    name: string | null;

    @ApiProperty({ type: String, nullable: true })
    logoUrl: string | null;

    @ApiProperty({ enum: SafetyLevel })
    level: SafetyLevel;

    @ApiProperty({ type: [SafetyReasonDto] })
    reasons: SafetyReasonDto[];

    @ApiProperty({ description: 'Version of the safety thresholds applied' })
    rulesVersion: number;

    @ApiProperty({ example: 'CoinGecko API' })
    source: string;
}

export class TokenCostResponseDto {
    @ApiProperty()
    mint: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description:
            'Token base units the route needs to deliver the remaining USDC',
    })
    inBaseUnits: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'USDC minor units still owed on the invoice',
    })
    remainingUsdcMinor: string;

    @ApiProperty({
        description:
            'How much more than the bill paying with this token costs, in basis points',
    })
    premiumBps: number;
}
