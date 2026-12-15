import { generateKeyPairSync } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import {
    UserAccountStatus,
    UserRole,
} from '../../../../generated/prisma/enums';
import { PasswordUtil } from '../../../lib/password';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';

const PASSWORD = 'correct-horse';

const userWith = async (overrides = {}) => ({
    id: 'usr_1',
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    walletAddress: null,
    passwordHash: await PasswordUtil.hash(PASSWORD),
    role: UserRole.USER,
    status: UserAccountStatus.ACTIVE,
    passwordChangedAt: null,
    ...overrides,
});

const authWith = async (user: unknown) => {
    const moduleRef = await Test.createTestingModule({
        providers: [
            AuthService,
            { provide: JwtService, useValue: { sign: () => 'jwt' } },
            {
                provide: UsersService,
                useValue: { findByEmail: jest.fn().mockResolvedValue(user) },
            },
        ],
    }).compile();
    return moduleRef.get(AuthService);
};

const LOGIN = { email: 'ada@example.com', password: PASSWORD };

describe('AuthService.login', () => {
    it('signs an active user in', async () => {
        const service = await authWith(await userWith());
        await expect(service.login(LOGIN)).resolves.toMatchObject({
            accessToken: 'jwt',
            user: { email: LOGIN.email, walletAddress: null },
        });
    });

    it('answers 403 for a suspended user with the right password', async () => {
        const service = await authWith(
            await userWith({ status: UserAccountStatus.SUSPENDED }),
        );
        await expect(service.login(LOGIN)).rejects.toBeInstanceOf(
            ForbiddenException,
        );
    });

    it('answers 401, not the status, for a suspended user with a wrong password', async () => {
        const service = await authWith(
            await userWith({ status: UserAccountStatus.SUSPENDED }),
        );
        await expect(
            service.login({ ...LOGIN, password: 'wrong-password' }),
        ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('answers invalid credentials for an account without a password', async () => {
        const service = await authWith(await userWith({ passwordHash: null }));
        await expect(service.login(LOGIN)).rejects.toBeInstanceOf(
            UnauthorizedException,
        );
    });
});

describe('JwtStrategy.validate', () => {
    const { publicKey } = generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    const strategyWith = (user: unknown) =>
        new JwtStrategy(
            {
                get: () => publicKey,
                getOrThrow: () => publicKey,
            } as unknown as ConfigService,
            {
                findSessionUser: jest.fn().mockResolvedValue(user),
            } as unknown as UsersService,
        );
    const PAYLOAD = {
        sub: 'usr_1',
        email: null,
        walletAddress: 'addr',
        role: UserRole.USER,
    };

    it('rejects the token of a user suspended since it was issued', async () => {
        const strategy = strategyWith(
            await userWith({ status: UserAccountStatus.SUSPENDED }),
        );
        await expect(strategy.validate(PAYLOAD)).rejects.toBeInstanceOf(
            UnauthorizedException,
        );
    });

    describe('after a password change', () => {
        const CHANGED = new Date('2026-12-15T12:00:00.000Z');
        const seconds = (date: Date) => date.getTime() / 1000;

        it('rejects a token issued before it', async () => {
            const strategy = strategyWith(
                await userWith({ passwordChangedAt: CHANGED }),
            );
            await expect(
                strategy.validate({ ...PAYLOAD, iat: seconds(CHANGED) - 1 }),
            ).rejects.toBeInstanceOf(UnauthorizedException);
        });

        it('rejects a token with no issued-at', async () => {
            const strategy = strategyWith(
                await userWith({ passwordChangedAt: CHANGED }),
            );
            await expect(strategy.validate(PAYLOAD)).rejects.toBeInstanceOf(
                UnauthorizedException,
            );
        });

        it('passes the token minted in the same second, and later ones', async () => {
            const strategy = strategyWith(
                await userWith({ passwordChangedAt: CHANGED }),
            );
            for (const iat of [seconds(CHANGED), seconds(CHANGED) + 60]) {
                await expect(
                    strategy.validate({ ...PAYLOAD, iat }),
                ).resolves.toMatchObject({ id: 'usr_1' });
            }
        });
    });

    it('passes any token when the password never changed', async () => {
        const strategy = strategyWith(
            await userWith({ passwordChangedAt: null }),
        );
        await expect(
            strategy.validate({ ...PAYLOAD, iat: 1 }),
        ).resolves.toMatchObject({ id: 'usr_1' });
    });

    it('passes an active wallet user through without an email', async () => {
        const strategy = strategyWith(
            await userWith({ email: null, walletAddress: 'addr' }),
        );
        await expect(strategy.validate(PAYLOAD)).resolves.toMatchObject({
            id: 'usr_1',
            email: null,
            walletAddress: 'addr',
        });
    });
});
