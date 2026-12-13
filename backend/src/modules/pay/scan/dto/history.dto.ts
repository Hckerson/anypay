import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { ActivityKind, HistoryRange } from '../../../../common/enums/market';

export class TokenHistoryQueryDto {
    @ApiProperty({ enum: HistoryRange, enumName: 'HistoryRange' })
    @IsEnum(HistoryRange)
    range: HistoryRange;
}

export class CandleDto {
    @ApiProperty({ description: 'Candle open time, Unix seconds' })
    t: number;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Open, USD per whole token scaled by 10^priceScale',
    })
    open: string;

    @ApiProperty({ type: String, format: 'int64' })
    high: string;

    @ApiProperty({ type: String, format: 'int64' })
    low: string;

    @ApiProperty({ type: String, format: 'int64' })
    close: string;

    @ApiProperty({ type: String, format: 'int64' })
    volumeUsdMicro: string;
}

export class TokenHistoryResponseDto {
    @ApiProperty()
    mint: string;

    @ApiProperty({ enum: HistoryRange, enumName: 'HistoryRange' })
    range: HistoryRange;

    @ApiProperty({ type: [CandleDto], description: 'Oldest first' })
    candles: CandleDto[];

    @ApiProperty({
        type: String,
        format: 'int64',
        nullable: true,
        description: 'Live price, scaled by 10^priceScale; null when unpriced',
    })
    priceUsdScaled: string | null;

    @ApiProperty({ type: Number, nullable: true })
    change24hBps: number | null;

    @ApiProperty({ description: 'Decimal places in every scaled price' })
    priceScale: number;

    @ApiProperty({ format: 'date-time' })
    fetchedAt: Date;

    @ApiProperty({ example: 'CoinGecko API' })
    source: string;
}

export class ActivityRequestDto {
    @ApiProperty({ description: 'Any base58 mainnet wallet; read-only' })
    @IsString()
    address: string;
}

export class ActivityChangeDto {
    @ApiProperty({ description: 'Mint; native SOL as the wrapped-SOL mint' })
    mint: string;

    @ApiProperty({
        type: String,
        format: 'int64',
        description: 'Signed change in base units, network fee excluded',
    })
    deltaBaseUnits: string;

    @ApiProperty()
    decimals: number;
}

export class ActivityItemDto {
    @ApiProperty()
    signature: string;

    @ApiProperty({ type: Date, format: 'date-time', nullable: true })
    blockTime: Date | null;

    @ApiProperty()
    failed: boolean;

    @ApiProperty({ enum: ActivityKind, enumName: 'ActivityKind' })
    kind: ActivityKind;

    @ApiProperty({
        type: [ActivityChangeDto],
        description: 'Largest change first',
    })
    changes: ActivityChangeDto[];

    @ApiProperty({
        type: String,
        format: 'int64',
        nullable: true,
        description: 'USD micro-units of the largest change at the live price',
    })
    valueUsdMicro: string | null;
}

export class WalletActivityResponseDto {
    @ApiProperty()
    address: string;

    @ApiProperty({ type: [ActivityItemDto], description: 'Newest first' })
    items: ActivityItemDto[];

    @ApiProperty({ format: 'date-time' })
    fetchedAt: Date;

    @ApiProperty({ example: 'Solana RPC' })
    source: string;
}
