import { ApiPropertyOptional, IntersectionType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import {
    UserAccountStatus,
    UserRole,
} from '../../../../../generated/prisma/enums';
import { PageQueryDto } from '../../../../common/dto';
import {
    DEFAULT_SORT_ORDER,
    DEFAULT_USER_SORT,
    SortOrder,
    USER_QUERY_MAX_LENGTH,
    UserSort,
} from '../../../../common/enums/users';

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

export class UserSortDto {
    @ApiPropertyOptional({
        enum: UserSort,
        enumName: 'UserSort',
        default: DEFAULT_USER_SORT,
        description: 'Column to sort by; name sorts on the full name.',
    })
    @IsOptional()
    @IsEnum(UserSort)
    sort?: UserSort = DEFAULT_USER_SORT;

    @ApiPropertyOptional({
        enum: SortOrder,
        enumName: 'SortOrder',
        default: DEFAULT_SORT_ORDER,
        description: 'Sort direction; users never active sort last.',
    })
    @IsOptional()
    @IsEnum(SortOrder)
    order?: SortOrder = DEFAULT_SORT_ORDER;
}

export class UserQueryDto extends IntersectionType(
    PageQueryDto,
    UserFilterDto,
    UserSortDto,
) {}
