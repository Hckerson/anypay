import {
    BadRequestException,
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
    MS_PER_SECOND,
    NO_PASSWORD_SET,
    OWN_PASSWORD_NEEDS_CURRENT,
    OWN_PROFILE_ONLY,
    PASSWORD_NEEDS_EMAIL,
    USER_EXISTS,
    USER_NOT_FOUND,
    WRONG_CURRENT_PASSWORD,
} from '../../../common/enums/auth';
import {
    RECORD_NOT_FOUND,
    UNIQUE_VIOLATION,
} from '../../../common/enums/prisma';
import { Prisma, User } from '../../../../generated/prisma/client';
import {
    UserAccountStatus,
    UserRole,
} from '../../../../generated/prisma/enums';
import { shortAddress } from '../../../lib/fiat';
import type { AuthUser } from '../../../common/security';
import { PasswordUtil } from '../../../lib/password';
import {
    DEFAULT_SORT_ORDER,
    DEFAULT_USER_SORT,
    UserSort,
} from '../../../common/enums/users';
import {
    ChangePasswordDto,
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
            { walletAddress: { contains: q } },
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

/**
 * Whole seconds, because a token's `iat` is: the session minted right after a
 * change carries the same second and must still pass the JWT check.
 */
const sessionCutoff = (): Date =>
    new Date(Math.floor(Date.now() / MS_PER_SECOND) * MS_PER_SECOND);

/** What the JWT check reads: the profile plus when the password last changed. */
export const sessionUserSelect = {
    ...userSelect,
    passwordChangedAt: true,
} as const satisfies Prisma.UserSelect;

export type SessionUserRow = Prisma.UserGetPayload<{
    select: typeof sessionUserSelect;
}>;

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

    async findSessionUser(id: string): Promise<SessionUserRow | null> {
        return this.userRepo.findUnique({
            where: { id },
            select: sessionUserSelect,
        });
    }

    async findOne(id: string): Promise<UserResponse> {
        const user = await this.findById(id);
        if (!user) throw new NotFoundException(USER_NOT_FOUND);
        return user;
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.userRepo.findUnique({ where: { email } });
    }

    async findByWalletAddress(walletAddress: string): Promise<User | null> {
        return this.userRepo.findUnique({ where: { walletAddress } });
    }

    /** A first wallet sign-in: named by its short address, active at once, no email or password. */
    async createWalletUser(
        walletAddress: string,
        role: UserRole,
    ): Promise<User> {
        const created = await this.userRepo
            .create({
                data: {
                    walletAddress,
                    fullName: shortAddress(walletAddress),
                    role,
                    status: UserAccountStatus.ACTIVE,
                },
            })
            .catch(translateRepoError);
        await this.cache.incr(STATS_CACHE_VERSION_KEY);
        return created;
    }

    async setRole(id: string, role: UserRole): Promise<User> {
        return this.userRepo
            .update({ where: { id }, data: { role } })
            .catch(translateRepoError);
    }

    async update(
        caller: AuthUser,
        id: string,
        dto: UpdateUserDto,
    ): Promise<UserResponse> {
        this.assertMayUpdate(caller, id, dto);
        const { password, ...changes } = dto;
        if (password && !changes.email) await this.assertHasEmail(id);
        const passwordHash = password
            ? await PasswordUtil.hash(password)
            : undefined;
        // An admin reset signs the account out everywhere.
        const passwordChangedAt = password ? sessionCutoff() : undefined;
        return this.userRepo
            .update({
                where: { id },
                data: { ...changes, passwordHash, passwordChangedAt },
                select: userSelect,
            })
            .catch(translateRepoError);
    }

    /**
     * The caller's own password, only with the current one; a wallet account has none
     * to change. Every session issued before the change stops working.
     */
    async changePassword(
        id: string,
        { currentPassword, newPassword }: ChangePasswordDto,
    ): Promise<UserResponse> {
        const user = await this.userRepo.findUnique({
            where: { id },
            select: { passwordHash: true },
        });
        if (!user) throw new NotFoundException(USER_NOT_FOUND);
        if (!user.passwordHash) throw new BadRequestException(NO_PASSWORD_SET);
        const matches = await PasswordUtil.compare(
            currentPassword,
            user.passwordHash,
        );
        if (!matches) throw new BadRequestException(WRONG_CURRENT_PASSWORD);
        const passwordHash = await PasswordUtil.hash(newPassword);
        return this.userRepo
            .update({
                where: { id },
                data: { passwordHash, passwordChangedAt: sessionCutoff() },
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

    /** A password only signs in with an email, so a wallet account without one can't take it. */
    private async assertHasEmail(id: string): Promise<void> {
        const target = await this.userRepo.findUnique({
            where: { id },
            select: { email: true },
        });
        if (!target) throw new NotFoundException(USER_NOT_FOUND);
        if (!target.email) throw new BadRequestException(PASSWORD_NEEDS_EMAIL);
    }

    private assertMayUpdate(caller: AuthUser, id: string, dto: UpdateUserDto) {
        // Only an admin resetting someone else's password skips the current one.
        if (dto.password !== undefined && caller.id === id) {
            throw new ForbiddenException(OWN_PASSWORD_NEEDS_CURRENT);
        }
        if (caller.role === UserRole.ADMIN) return;
        if (caller.id !== id) throw new ForbiddenException(OWN_PROFILE_ONLY);
        if (dto.role !== undefined || dto.status !== undefined) {
            throw new ForbiddenException(ADMIN_ONLY_FIELDS);
        }
    }
}
