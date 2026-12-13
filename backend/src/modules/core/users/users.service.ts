import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { UserRepo } from '../../../common/repos/user.repo';
import { CacheService } from '../../../common/cache/cache.service';
import { STATS_CACHE_VERSION_KEY } from '../../../common/enums/cache';
import { RepoError } from '../../../common/errors/repo.error';
import {
    ADMIN_ONLY_FIELDS,
    CANNOT_REMOVE_SELF,
    OWN_PROFILE_ONLY,
    USER_EXISTS,
    USER_NOT_FOUND,
} from '../../../common/enums/auth';
import {
    RECORD_NOT_FOUND,
    UNIQUE_VIOLATION,
} from '../../../common/enums/prisma';
import { Prisma, User } from '../../../../generated/prisma/client';
import { UserRole } from '../../../../generated/prisma/enums';
import type { AuthUser } from '../../../common/security';
import { PasswordUtil } from '../../../lib/password';
import {
    DEFAULT_SORT_ORDER,
    DEFAULT_USER_SORT,
    UserSort,
} from '../../../common/enums/users';
import {
    CreateUserDto,
    UpdateUserDto,
    UserCountResponseDto,
    UserFilterDto,
    UserQueryDto,
    UserResponse,
    UserSortDto,
    userSelect,
} from './dto';

const filterWhere = ({
    q,
    role,
    status,
}: UserFilterDto): Prisma.UserWhereInput => ({
    ...(role && { role }),
    ...(status && { status }),
    ...(q && {
        OR: [
            { fullName: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
        ],
    }),
});

const sortWith = ({
    sort = DEFAULT_USER_SORT,
    order = DEFAULT_SORT_ORDER,
}: UserSortDto): Prisma.UserOrderByWithRelationInput[] => {
    const tieBreak = { id: order };
    switch (sort) {
        case UserSort.NAME:
            return [{ fullName: order }, tieBreak];
        case UserSort.LAST_ACTIVE:
            return [{ lastActive: { sort: order, nulls: 'last' } }, tieBreak];
        case UserSort.CREATED_AT:
            return [{ createdAt: order }, tieBreak];
    }
};

const translateRepoError = (error: unknown): never => {
    if (error instanceof RepoError && error.hasPrismaCode(UNIQUE_VIOLATION)) {
        throw new ConflictException(USER_EXISTS);
    }
    if (error instanceof RepoError && error.hasPrismaCode(RECORD_NOT_FOUND)) {
        throw new NotFoundException(USER_NOT_FOUND);
    }
    throw error;
};

@Injectable()
export class UsersService {
    constructor(
        private readonly userRepo: UserRepo,
        private readonly cache: CacheService,
    ) {}

    async create(dto: CreateUserDto): Promise<UserResponse> {
        const { password, ...rest } = dto;
        const passwordHash = await PasswordUtil.hash(password);
        const created = await this.userRepo
            .create({ data: { ...rest, passwordHash }, select: userSelect })
            .catch(translateRepoError);
        await this.cache.incr(STATS_CACHE_VERSION_KEY);
        return created;
    }

    async findAll(query: UserQueryDto): Promise<UserResponse[]> {
        const { limit, offset, sort, order, ...filter } = query;
        return this.userRepo.findMany({
            where: filterWhere(filter),
            select: userSelect,
            orderBy: sortWith({ sort, order }),
            take: limit,
            skip: offset,
        });
    }

    async count(filter: UserFilterDto): Promise<UserCountResponseDto> {
        return {
            total: await this.userRepo.count({ where: filterWhere(filter) }),
        };
    }

    async findById(id: string): Promise<UserResponse | null> {
        return this.userRepo.findUnique({ where: { id }, select: userSelect });
    }

    async findOne(id: string): Promise<UserResponse> {
        const user = await this.findById(id);
        if (!user) throw new NotFoundException(USER_NOT_FOUND);
        return user;
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.userRepo.findUnique({ where: { email } });
    }

    async update(
        caller: AuthUser,
        id: string,
        dto: UpdateUserDto,
    ): Promise<UserResponse> {
        this.assertMayUpdate(caller, id, dto);
        const { password, ...changes } = dto;
        const passwordHash = password
            ? await PasswordUtil.hash(password)
            : undefined;
        return this.userRepo
            .update({
                where: { id },
                data: { ...changes, passwordHash },
                select: userSelect,
            })
            .catch(translateRepoError);
    }

    async remove(caller: AuthUser, id: string): Promise<UserResponse> {
        if (caller.id === id) throw new ForbiddenException(CANNOT_REMOVE_SELF);
        const deleted = await this.userRepo
            .delete({ where: { id }, select: userSelect })
            .catch(translateRepoError);
        await this.cache.incr(STATS_CACHE_VERSION_KEY);
        return deleted;
    }

    private assertMayUpdate(caller: AuthUser, id: string, dto: UpdateUserDto) {
        if (caller.role === UserRole.ADMIN) return;
        if (caller.id !== id) throw new ForbiddenException(OWN_PROFILE_ONLY);
        if (dto.role !== undefined || dto.status !== undefined) {
            throw new ForbiddenException(ADMIN_ONLY_FIELDS);
        }
    }
}
