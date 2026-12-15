import { Test } from '@nestjs/testing';
import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    HttpStatus,
    NotFoundException,
    ValidationPipe,
} from '@nestjs/common';
import { Prisma } from '../../../../generated/prisma/client';
import { UserRole } from '../../../../generated/prisma/enums';
import { UserRepo } from '../../../common/repos/user.repo';
import { CacheService } from '../../../common/cache/cache.service';
import { STATS_CACHE_VERSION_KEY } from '../../../common/enums/cache';
import { RepoError } from '../../../common/errors/repo.error';
import {
    RECORD_NOT_FOUND,
    UNIQUE_VIOLATION,
} from '../../../common/enums/prisma';
import { PasswordUtil } from '../../../lib/password';
import { SortOrder, UserSort } from '../../../common/enums/users';
import type { AuthUser } from '../../../common/security';
import { validationException } from '../../../common/errors/field-errors';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    NO_PASSWORD_SET,
    OWN_PASSWORD_NEEDS_CURRENT,
    OWN_PROFILE_ONLY,
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    WRONG_CURRENT_PASSWORD,
} from '../../../common/enums/auth';
import { ChangePasswordDto } from './dto';
import { UsersService } from './users.service';

const DTO = {
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'correct-horse',
};

const MEMBER: AuthUser = {
    id: 'usr_1',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: UserRole.USER,
};

const ADMIN: AuthUser = {
    id: 'usr_9',
    name: 'Admin User',
    email: 'admin@example.com',
    role: UserRole.ADMIN,
};

type RepoMock = Partial<Record<keyof UserRepo, jest.Mock>>;

const serviceWith = async (
    repo: RepoMock,
    incr = jest.fn().mockResolvedValue(1),
) => {
    const moduleRef = await Test.createTestingModule({
        providers: [
            UsersService,
            { provide: UserRepo, useValue: repo },
            { provide: CacheService, useValue: { incr } },
        ],
    }).compile();
    return moduleRef.get(UsersService);
};

const prismaFailure = (code: string) =>
    new RepoError(
        'Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        new Prisma.PrismaClientKnownRequestError('Prisma', {
            code,
            clientVersion: 'test',
        }),
    );

const capturing = () =>
    jest.fn(
        (params: {
            data: { passwordHash?: string; passwordChangedAt?: Date };
        }) => Promise.resolve({ id: 'usr_1', ...params.data }),
    );

describe('UsersService.create', () => {
    it('answers 409 when the email is already registered', async () => {
        const create = jest
            .fn()
            .mockRejectedValue(prismaFailure(UNIQUE_VIOLATION));
        const service = await serviceWith({ create });

        await expect(service.create(DTO)).rejects.toBeInstanceOf(
            ConflictException,
        );
    });

    it('lets any other failure through unchanged', async () => {
        const failure = new RepoError(
            'Failed to create user',
            HttpStatus.INTERNAL_SERVER_ERROR,
            new Error('connection lost'),
        );
        const service = await serviceWith({
            create: jest.fn().mockRejectedValue(failure),
        });

        await expect(service.create(DTO)).rejects.toBe(failure);
    });

    it('never stores the plain password', async () => {
        const create = capturing();
        await (await serviceWith({ create })).create(DTO);

        const [[{ data }]] = create.mock.calls;
        expect(data).not.toHaveProperty('password');
        await expect(
            PasswordUtil.compare(DTO.password, data.passwordHash ?? ''),
        ).resolves.toBe(true);
    });
});

describe('UsersService.findAll', () => {
    it('asks the repo for exactly the requested page, in a stable order', async () => {
        const findMany = jest.fn().mockResolvedValue([]);
        const service = await serviceWith({ findMany });

        await service.findAll({ limit: 5, offset: 10 });

        expect(findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                take: 5,
                skip: 10,
                orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
            }),
        );
    });
});

describe('UsersService sorting', () => {
    const expectOrder = async (query: object, orderBy: unknown) => {
        const findMany = jest.fn().mockResolvedValue([]);
        const service = await serviceWith({ findMany });
        await service.findAll({ limit: 20, offset: 0, ...query });
        expect(findMany).toHaveBeenCalledWith(
            expect.objectContaining({ orderBy }),
        );
    };

    it('sorts by name on the full name, in the asked direction', async () => {
        await expectOrder({ sort: UserSort.NAME, order: SortOrder.DESC }, [
            { fullName: 'desc' },
            { id: 'desc' },
        ]);
    });

    it('puts users who were never active last, either way', async () => {
        await expectOrder(
            { sort: UserSort.LAST_ACTIVE, order: SortOrder.ASC },
            [{ lastActive: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }],
        );
    });

    it('sorts by join date, oldest first, when nothing is asked for', async () => {
        await expectOrder({}, [{ createdAt: 'asc' }, { id: 'asc' }]);
    });
});

describe('UsersService search and filters', () => {
    it('matches name or email in any case, or a wallet address and narrows by role and status', async () => {
        const findMany = jest.fn().mockResolvedValue([]);
        const service = await serviceWith({ findMany });

        await service.findAll({
            limit: 20,
            offset: 0,
            q: 'ada',
            role: UserRole.ADMIN,
            status: 'ACTIVE',
        });

        expect(findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    role: UserRole.ADMIN,
                    status: 'ACTIVE',
                    OR: [
                        { fullName: { contains: 'ada', mode: 'insensitive' } },
                        { email: { contains: 'ada', mode: 'insensitive' } },
                        { walletAddress: { contains: 'ada' } },
                    ],
                },
            }),
        );
    });

    it('adds no condition when nothing is asked for', async () => {
        const findMany = jest.fn().mockResolvedValue([]);
        const service = await serviceWith({ findMany });

        await service.findAll({ limit: 20, offset: 0 });

        expect(findMany).toHaveBeenCalledWith(
            expect.objectContaining({ where: {} }),
        );
    });

    it('counts with the same conditions as the list', async () => {
        const count = jest.fn().mockResolvedValue(3);
        const service = await serviceWith({ count });

        await expect(service.count({ q: 'ada' })).resolves.toEqual({
            total: 3,
        });
        expect(count).toHaveBeenCalledWith({
            where: {
                OR: [
                    { fullName: { contains: 'ada', mode: 'insensitive' } },
                    { email: { contains: 'ada', mode: 'insensitive' } },
                    { walletAddress: { contains: 'ada' } },
                ],
            },
        });
    });
});

describe('UsersService.findOne', () => {
    it('answers 404 instead of an empty profile', async () => {
        const service = await serviceWith({
            findUnique: jest.fn().mockResolvedValue(null),
        });

        await expect(service.findOne('usr_2')).rejects.toBeInstanceOf(
            NotFoundException,
        );
    });

    it('still lets the guard ask without throwing', async () => {
        const service = await serviceWith({
            findUnique: jest.fn().mockResolvedValue(null),
        });

        await expect(service.findById('usr_2')).resolves.toBeNull();
    });
});

describe('UsersService.update', () => {
    it('refuses to let a member edit someone else', async () => {
        const update = capturing();
        const service = await serviceWith({ update });

        await expect(
            service.update(MEMBER, 'usr_2', { fullName: 'Mallory' }),
        ).rejects.toBeInstanceOf(ForbiddenException);
        expect(update).not.toHaveBeenCalled();
    });

    it('refuses to let a member promote themselves', async () => {
        const service = await serviceWith({ update: capturing() });

        await expect(
            service.update(MEMBER, MEMBER.id, { role: UserRole.ADMIN }),
        ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('lets a member edit their own profile', async () => {
        const update = capturing();
        await (
            await serviceWith({ update })
        ).update(MEMBER, MEMBER.id, { bio: 'Analyst' });

        expect(update).toHaveBeenCalledTimes(1);
    });

    it("lets an admin change anyone's role", async () => {
        const update = capturing();
        await (
            await serviceWith({ update })
        ).update(ADMIN, 'usr_2', { role: UserRole.ADMIN });

        const [[params]] = update.mock.calls;
        expect(params).toMatchObject({
            where: { id: 'usr_2' },
            data: { role: UserRole.ADMIN },
        });
    });

    it("hashes an admin's reset of another account and signs that account out", async () => {
        const update = capturing();
        const findUnique = jest.fn().mockResolvedValue({ email: DTO.email });
        await (
            await serviceWith({ update, findUnique })
        ).update(ADMIN, 'usr_2', { password: 'new-password' });

        const [[{ data }]] = update.mock.calls;
        expect(data).not.toHaveProperty('password');
        await expect(
            PasswordUtil.compare('new-password', data.passwordHash ?? ''),
        ).resolves.toBe(true);
        expect(data.passwordChangedAt).toBeInstanceOf(Date);
        expect(data.passwordChangedAt?.getMilliseconds()).toBe(0);
    });

    it('leaves the sign-out time alone when no password is set', async () => {
        const update = capturing();
        await (
            await serviceWith({ update })
        ).update(MEMBER, MEMBER.id, { bio: 'Analyst' });

        const [[{ data }]] = update.mock.calls;
        expect(data.passwordChangedAt).toBeUndefined();
    });

    it.each([
        ['a member', MEMBER],
        ['an admin', ADMIN],
    ])(
        'refuses %s setting their own password without the current one',
        async (_who, caller) => {
            const update = capturing();
            const service = await serviceWith({ update });

            await expect(
                service.update(caller, caller.id, { password: 'new-password' }),
            ).rejects.toEqual(
                new ForbiddenException(OWN_PASSWORD_NEEDS_CURRENT),
            );
            expect(update).not.toHaveBeenCalled();
        },
    );

    it("refuses a member setting someone else's password", async () => {
        const update = capturing();
        const service = await serviceWith({ update });

        await expect(
            service.update(MEMBER, 'usr_2', { password: 'new-password' }),
        ).rejects.toEqual(new ForbiddenException(OWN_PROFILE_ONLY));
        expect(update).not.toHaveBeenCalled();
    });

    it('refuses a password on a wallet account with no email', async () => {
        const update = capturing();
        const findUnique = jest.fn().mockResolvedValue({ email: null });
        const service = await serviceWith({ update, findUnique });

        await expect(
            service.update(ADMIN, 'usr_2', { password: 'new-password' }),
        ).rejects.toBeInstanceOf(BadRequestException);
        expect(update).not.toHaveBeenCalled();
    });

    it('answers 404 for a user that does not exist', async () => {
        const service = await serviceWith({
            update: jest
                .fn()
                .mockRejectedValue(prismaFailure(RECORD_NOT_FOUND)),
        });

        await expect(
            service.update(ADMIN, 'usr_2', { bio: 'Analyst' }),
        ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('answers 409 when the new email is taken', async () => {
        const service = await serviceWith({
            update: jest
                .fn()
                .mockRejectedValue(prismaFailure(UNIQUE_VIOLATION)),
        });

        await expect(
            service.update(MEMBER, MEMBER.id, { email: 'taken@example.com' }),
        ).rejects.toBeInstanceOf(ConflictException);
    });
});

describe('UsersService.remove', () => {
    it('refuses to let an admin delete their own account', async () => {
        const remove = jest.fn();
        const service = await serviceWith({ delete: remove });

        await expect(service.remove(ADMIN, ADMIN.id)).rejects.toBeInstanceOf(
            ForbiddenException,
        );
        expect(remove).not.toHaveBeenCalled();
    });

    it('answers 404 for a user that does not exist', async () => {
        const service = await serviceWith({
            delete: jest
                .fn()
                .mockRejectedValue(prismaFailure(RECORD_NOT_FOUND)),
        });

        await expect(service.remove(ADMIN, 'usr_2')).rejects.toBeInstanceOf(
            NotFoundException,
        );
    });

    it('invalidates the stats cache version after deleting a user', async () => {
        const incr = jest.fn().mockResolvedValue(1);
        const service = await serviceWith(
            { delete: jest.fn().mockResolvedValue({ id: 'usr_2' }) },
            incr,
        );

        await service.remove(ADMIN, 'usr_2');

        expect(incr).toHaveBeenCalledWith(STATS_CACHE_VERSION_KEY);
    });
});

describe('UsersService.changePassword', () => {
    const CURRENT = 'correct-horse';
    const NEXT = 'battery-staple';

    const withHash = async (passwordHash: string | null) => {
        const update = capturing();
        const findUnique = jest.fn().mockResolvedValue({ passwordHash });
        return { update, service: await serviceWith({ update, findUnique }) };
    };

    it('stores a hash of the new password once the current one matches, and signs out older sessions', async () => {
        const { update, service } = await withHash(
            await PasswordUtil.hash(CURRENT),
        );
        const before = Date.now();

        await service.changePassword(MEMBER.id, {
            currentPassword: CURRENT,
            newPassword: NEXT,
        });

        const [[{ data }]] = update.mock.calls;
        expect(Object.keys(data).sort()).toEqual([
            'passwordChangedAt',
            'passwordHash',
        ]);
        await expect(
            PasswordUtil.compare(NEXT, data.passwordHash ?? ''),
        ).resolves.toBe(true);
        // Whole seconds, so the session minted right after (same-second iat) still passes.
        const cutoff = data.passwordChangedAt?.getTime() ?? 0;
        expect(cutoff % 1000).toBe(0);
        expect(cutoff).toBeLessThanOrEqual(Date.now());
        expect(cutoff).toBeGreaterThan(before - 1000);
    });

    it('answers 400, not 401, when the current password is wrong', async () => {
        const { update, service } = await withHash(
            await PasswordUtil.hash(CURRENT),
        );

        await expect(
            service.changePassword(MEMBER.id, {
                currentPassword: 'not-it',
                newPassword: NEXT,
            }),
        ).rejects.toEqual(new BadRequestException(WRONG_CURRENT_PASSWORD));
        expect(update).not.toHaveBeenCalled();
    });

    it('answers 400 for a wallet account that has no password', async () => {
        const { update, service } = await withHash(null);

        await expect(
            service.changePassword(MEMBER.id, {
                currentPassword: CURRENT,
                newPassword: NEXT,
            }),
        ).rejects.toEqual(new BadRequestException(NO_PASSWORD_SET));
        expect(update).not.toHaveBeenCalled();
    });

    it('answers 404 when the account no longer exists', async () => {
        const service = await serviceWith({
            findUnique: jest.fn().mockResolvedValue(null),
        });

        await expect(
            service.changePassword(MEMBER.id, {
                currentPassword: CURRENT,
                newPassword: NEXT,
            }),
        ).rejects.toBeInstanceOf(NotFoundException);
    });
});

describe('ChangePasswordDto', () => {
    const pipe = new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        exceptionFactory: validationException,
    });
    const check = (body: Record<string, unknown>) =>
        pipe.transform(body, { type: 'body', metatype: ChangePasswordDto });

    it.each([
        ['too short', 'x'.repeat(PASSWORD_MIN_LENGTH - 1)],
        ['too long', 'x'.repeat(PASSWORD_MAX_LENGTH + 1)],
    ])(
        'refuses a new password that is %s, as registration does',
        async (_name, newPassword) => {
            await expect(
                check({ currentPassword: 'correct-horse', newPassword }),
            ).rejects.toMatchObject({ code: PayErrorCode.VALIDATION });
        },
    );

    it('refuses an empty current password', async () => {
        await expect(
            check({ currentPassword: '', newPassword: 'battery-staple' }),
        ).rejects.toMatchObject({ code: PayErrorCode.VALIDATION });
    });

    it('accepts a new password within the registration bounds', async () => {
        await expect(
            check({
                currentPassword: 'correct-horse',
                newPassword: 'x'.repeat(PASSWORD_MIN_LENGTH),
            }),
        ).resolves.toBeInstanceOf(ChangePasswordDto);
    });
});
