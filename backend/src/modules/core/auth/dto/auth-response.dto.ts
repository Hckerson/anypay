import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../../../generated/prisma/enums';

export class AuthResponseUserDto {
    @ApiProperty()
    id: string;

    @ApiProperty()
    name: string;

    @ApiProperty({ type: String, format: 'email', nullable: true })
    email: string | null;

    @ApiProperty({ type: String, nullable: true })
    walletAddress: string | null;

    @ApiProperty({ enum: UserRole })
    role: UserRole;
}

export class AuthResponseDto {
    @ApiProperty({ type: AuthResponseUserDto })
    user: AuthResponseUserDto;

    @ApiProperty()
    accessToken: string;
}
