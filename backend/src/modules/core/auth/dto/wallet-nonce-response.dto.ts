import { ApiProperty } from '@nestjs/swagger';

/** The SIWS input as the server stored it; pass it to the wallet's `signIn` unchanged. */
export class SiwsInputDto {
    @ApiProperty({ example: 'anypay.app' })
    domain: string;

    @ApiProperty()
    address: string;

    @ApiProperty()
    statement: string;

    @ApiProperty({ format: 'uri' })
    uri: string;

    @ApiProperty({ example: '1' })
    version: string;

    @ApiProperty({ example: 'solana:mainnet' })
    chainId: string;

    @ApiProperty()
    nonce: string;

    @ApiProperty({ format: 'date-time' })
    issuedAt: string;

    @ApiProperty({ format: 'date-time' })
    expirationTime: string;
}

export class WalletNonceResponseDto {
    @ApiProperty({ type: SiwsInputDto })
    input: SiwsInputDto;

    @ApiProperty({
        description:
            'The exact message to sign with `signMessage` when the wallet has no `signIn`',
    })
    messageText: string;
}
