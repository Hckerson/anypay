import { ApiPropertyOptional, IntersectionType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import {
    UserAccountStatus,
    UserRole,
} from '../../../../../generated/prisma/enums';
import { PageQueryDto } from '../../../../common/dto';
import { USER_QUERY_MAX_LENGTH } from '../../../../common/enums/users';

const trimmed = ({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value;

export class UserFilterDto {
    @ApiPropertyOptional({
        maxLength: USER_QUERY_MAX_LENGTH,
        description: 'Part of a name or email, any case.',
    })
    @IsOptional()
    @Transform(trimmed)
    @IsString()
    @MaxLength(USER_QUERY_MAX_LENGTH)
    q?: string;

    @ApiPropertyOptional({ enum: UserRole })
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @ApiPropertyOptional({ enum: UserAccountStatus })
    @IsOptional()
    @IsEnum(UserAccountStatus)
    status?: UserAccountStatus;
}

export class UserQueryDto extends IntersectionType(
    PageQueryDto,
    UserFilterDto,
) {}
