import { ApiProperty } from '@nestjs/swagger';
import { SafetyLevel } from '../../../../common/enums/market';
import { PayErrorCode } from '../../../../common/enums/pay';
import { SafetyReasonDto } from '../../scan/dto/safety.dto';

const INT64 = { type: String, format: 'int64' } as const;

export class PlanDroppedDto {
    @ApiProperty({ description: 'Base58 token mint a re-pick dropped' })
    mint: string;

    @ApiProperty({ type: String, nullable: true })
    symbol: string | null;

    @ApiProperty({
        enum: PayErrorCode,
        enumName: 'PayErrorCode',
        description: 'Why it was dropped (no route, a failed simulation, …)',
    })
    failure: PayErrorCode;

    @ApiProperty({ description: 'The reason as shown to the buyer' })
    failureText: string;
}

export class PlanSkippedDto {
    @ApiProperty({ description: 'Base58 token mint the picker never tried' })
    mint: string;

    @ApiProperty({ type: String, nullable: true })
    symbol: string | null;

    @ApiProperty({ enum: SafetyLevel, enumName: 'SafetyLevel' })
    level: SafetyLevel;

    @ApiProperty({ type: [SafetyReasonDto] })
    reasons: SafetyReasonDto[];
}

export class PlanLegDto {
    @ApiProperty({ description: 'Base58 token mint this leg spends' })
    mint: string;

    @ApiProperty({ type: String, nullable: true })
    symbol: string | null;

    @ApiProperty({
        type: 'integer',
        nullable: true,
        description:
            'Decimals of inBaseUnits, from the wallet scan; null only if the mint was not among the holdings',
    })
    decimals: number | null;

    @ApiProperty({
        ...INT64,
        description:
            "This leg's share of the bill, USDC minor units, without the fee repayment; pass { mint, outUsdcMinor } to the batch quote as is",
    })
    outUsdcMinor: string;

    @ApiProperty({
        ...INT64,
        nullable: true,
        description:
            'Token base units the routed swap spends; null when no route was built',
    })
    inBaseUnits: string | null;

    @ApiProperty({
        ...INT64,
        nullable: true,
        description:
            "USDC repaid to AnyPay's relayer in this leg; null when the buyer pays the fee",
    })
    reimbursementUsdcMinor: string | null;

    @ApiProperty({ description: 'Built and simulated on mainnet' })
    ok: boolean;

    @ApiProperty({
        enum: PayErrorCode,
        enumName: 'PayErrorCode',
        nullable: true,
        description:
            'Why this leg cannot pay. ROUTING_UNAVAILABLE is a swap-service outage (try again), not a missing route.',
    })
    failure: PayErrorCode | null;

    @ApiProperty({ type: String, nullable: true })
    failureText: string | null;
}

export class PlanResponseDto {
    @ApiProperty({ description: 'Base58 wallet the plan spends from' })
    owner: string;

    @ApiProperty({ ...INT64, description: 'Bill in USDC minor units' })
    targetUsdcMinor: string;

    @ApiProperty({
        ...INT64,
        description:
            '0 when the legs cover the bill; otherwise what is still missing',
    })
    shortUsdcMinor: string;

    @ApiProperty({
        type: [PlanLegDto],
        description: 'In spending order, at most 3',
    })
    legs: PlanLegDto[];

    @ApiProperty({ description: 'Every leg simulated and the bill is covered' })
    payable: boolean;

    @ApiProperty({
        description: "AnyPay's relayer pays each leg's network fee",
    })
    sponsored: boolean;

    @ApiProperty({
        type: [PlanDroppedDto],
        description:
            'Tokens tried and dropped, each with its reason (no route, a failed simulation, …)',
    })
    dropped: PlanDroppedDto[];

    @ApiProperty({
        type: [PlanSkippedDto],
        description:
            'Risky holdings never tried, most valuable first (at most PLAN_SKIPPED_LIMIT)',
    })
    skipped: PlanSkippedDto[];

    @ApiProperty({ format: 'date-time' })
    plannedAt: Date;

    @ApiProperty({ example: 'CoinGecko API' })
    source: string;
}
