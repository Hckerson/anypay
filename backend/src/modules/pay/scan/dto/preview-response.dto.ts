import { ApiProperty } from '@nestjs/swagger';
import { ExcludedTokenDto, TokenOptionDto } from './scan-response.dto';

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
