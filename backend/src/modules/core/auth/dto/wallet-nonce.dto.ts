import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';
import { BASE58_ADDRESS } from '../../../../common/enums/validation';

export class WalletNonceDto {
    @ApiProperty({
        description: 'Base58 address of the connected wallet',
        example: '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin',
        pattern: BASE58_ADDRESS.source,
    })
    @IsString()
    @Matches(BASE58_ADDRESS)
    address: string;
}
