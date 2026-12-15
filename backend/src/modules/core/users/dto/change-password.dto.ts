import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
} from '../../../../common/enums/auth';

export class ChangePasswordDto {
    @ApiProperty({ maxLength: PASSWORD_MAX_LENGTH })
    @IsString()
    @IsNotEmpty()
    @MaxLength(PASSWORD_MAX_LENGTH)
    currentPassword: string;

    /** The same bounds as registration. */
    @ApiProperty({
        minLength: PASSWORD_MIN_LENGTH,
        maxLength: PASSWORD_MAX_LENGTH,
    })
    @IsString()
    @MinLength(PASSWORD_MIN_LENGTH)
    @MaxLength(PASSWORD_MAX_LENGTH)
    newPassword: string;
}
