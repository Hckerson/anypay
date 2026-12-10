import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

/** Body a Blink client or Solana Pay wallet POSTs: the account that will sign. */
export class ActionPostDto {
    @ApiProperty({ description: 'Base58 wallet that will sign and pay' })
    @IsString()
    account: string;

    @ApiPropertyOptional({
        description: 'Action parameter values some clients echo back',
    })
    @IsOptional()
    @IsObject()
    data?: Record<string, unknown>;
}

export class ActionMintQueryDto {
    @ApiPropertyOptional({ description: 'Token mint to pay with' })
    @IsOptional()
    @IsString()
    mint?: string;
}

export class ShareLinksResponseDto {
    @ApiProperty({ example: '/pay/3f2b…' })
    checkoutPath: string;

    @ApiProperty({
        description: 'Solana Action URL (GET metadata, POST transaction)',
    })
    actionUrl: string;

    @ApiProperty({
        description:
            'Blink rendered by dial.to; works without registry approval',
    })
    blinkUrl: string;

    @ApiProperty({
        description: 'Solana Pay transaction-request URL to encode in the QR',
    })
    solanaPayUrl: string;
}
