import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class ScanRequestDto {
    @ApiProperty({ description: 'Base58 wallet the buyer connected' })
    @IsString()
    owner: string;
}

export class PreviewRequestDto {
    @ApiProperty({
        description: 'Any base58 mainnet wallet; read-only, nothing is signed',
    })
    @IsString()
    address: string;
}

export class TokenCostQueryDto {
    @ApiProperty({ format: 'uuid' })
    @IsUUID()
    intentId: string;

    @ApiProperty({ description: 'Base58 wallet that would pay' })
    @IsString()
    owner: string;
}
