import { ApiProperty } from '@nestjs/swagger';
import { IsBase64, IsString, Matches, MaxLength } from 'class-validator';
import {
    BASE58_ADDRESS,
    SIWS_NONCE_PATTERN,
} from '../../../../common/enums/validation';

/** The wallet's output. Every byte field is standard base64 (`btoa` / `Buffer.toString('base64')`). */
export class WalletVerifyDto {
    @ApiProperty({
        description: 'Nonce from POST /auth/wallet/nonce',
        pattern: SIWS_NONCE_PATTERN.source,
    })
    @IsString()
    @Matches(SIWS_NONCE_PATTERN)
    nonce: string;

    @ApiProperty({
        description: 'Base58 address the wallet signed with',
        pattern: BASE58_ADDRESS.source,
    })
    @IsString()
    @Matches(BASE58_ADDRESS)
    address: string;

    @ApiProperty({ description: 'Ed25519 public key, base64' })
    @IsBase64()
    @MaxLength(64)
    publicKey: string;

    @ApiProperty({
        description:
            'Bytes the wallet signed, base64. With `signMessage`, the UTF-8 of `messageText`',
    })
    @IsBase64()
    @MaxLength(4096)
    signedMessage: string;

    @ApiProperty({ description: 'Ed25519 signature, base64' })
    @IsBase64()
    @MaxLength(128)
    signature: string;
}
