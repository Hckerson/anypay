import { generateKeyPairSync, sign, type KeyObject } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { createSignInMessage } from '@solana/wallet-standard-util';
import {
    UserAccountStatus,
    UserRole,
} from '../../../../generated/prisma/enums';
import { CacheService } from '../../../common/cache/cache.service';
import { SIWS_EXPIRED, SIWS_INVALID } from '../../../common/enums/auth';
import { encodeBase58 } from '../../../lib/base58';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { WalletAuthService } from './wallet-auth.service';
import type { WalletNonceResponseDto, WalletVerifyDto } from './dto';

const FRONTEND_URL = 'https://anypay.example';

type Wallet = { address: string; publicKey: Uint8Array; key: KeyObject };

const newWallet = (): Wallet => {
    const { publicKey, privateKey } = generateKeyPairSync('ed25519');
    const raw = Buffer.from(
        publicKey.export({ format: 'jwk' }).x ?? '',
        'base64url',
    );
    return {
        address: encodeBase58(raw),
        publicKey: new Uint8Array(raw),
        key: privateKey,
    };
};

const base64 = (bytes: Uint8Array) => Buffer.from(bytes).toString('base64');

/** What the browser posts after the wallet signed `message`. */
const outputFor = (
    wallet: Wallet,
    nonce: string,
    message: Uint8Array,
): WalletVerifyDto => ({
    nonce,
    address: wallet.address,
    publicKey: base64(wallet.publicKey),
    signedMessage: base64(message),
    signature: base64(sign(null, message, wallet.key)),
});

const memoryCache = () => {
    const store = new Map<string, string>();
    return {
        setJson: jest.fn((key: string, value: unknown) => {
            store.set(key, JSON.stringify(value));
            return Promise.resolve();
        }),
        takeJson: jest.fn((key: string) => {
            const raw = store.get(key);
            store.delete(key);
            return Promise.resolve(raw ? (JSON.parse(raw) as unknown) : null);
        }),
    };
};

const userRow = (address: string, overrides = {}) => ({
    id: 'usr_1',
    fullName: 'short',
    email: null,
    walletAddress: address,
    role: UserRole.USER,
    status: UserAccountStatus.ACTIVE,
    ...overrides,
});

const setup = async ({
    adminWallets = [] as string[],
    existing = null as ReturnType<typeof userRow> | null,
    live = false,
} = {}) => {
    const users = {
        findByWalletAddress: jest.fn().mockResolvedValue(existing),
        createWalletUser: jest.fn((address: string, role: UserRole) =>
            Promise.resolve(userRow(address, { role })),
        ),
        setRole: jest.fn((id: string, role: UserRole) =>
            Promise.resolve({ ...existing, id, role }),
        ),
    };
    const issue = jest.fn((user: { id: string; role: UserRole }) => ({
        user,
        accessToken: 'jwt',
    }));
    const config = {
        FRONTEND_URL,
        ADMIN_WALLETS: adminWallets,
        LIVE_ENABLED: live,
    } as Record<string, unknown>;
    const moduleRef = await Test.createTestingModule({
        providers: [
            WalletAuthService,
            { provide: CacheService, useValue: memoryCache() },
            { provide: UsersService, useValue: users },
            { provide: AuthService, useValue: { issue } },
            {
                provide: ConfigService,
                useValue: {
                    get: (key: string) => config[key],
                    getOrThrow: (key: string) => config[key],
                },
            },
        ],
    }).compile();
    return { service: moduleRef.get(WalletAuthService), users, issue };
};

const encode = (text: string) => new TextEncoder().encode(text);

describe('WalletAuthService', () => {
    let wallet: Wallet;
    beforeEach(() => {
        wallet = newWallet();
    });

    it('builds the whole input server-side with the frontend domain', async () => {
        const { service } = await setup();
        const { input, messageText }: WalletNonceResponseDto =
            await service.nonce({ address: wallet.address });

        expect(input).toMatchObject({
            domain: 'anypay.example',
            uri: FRONTEND_URL,
            address: wallet.address,
            chainId: 'solana:devnet',
            version: '1',
        });
        expect(input.nonce).toMatch(/^[0-9a-f]{32}$/);
        expect(
            Date.parse(input.expirationTime) - Date.parse(input.issuedAt),
        ).toBe(300_000);
        expect(messageText.startsWith('anypay.example wants you')).toBe(true);
    });

    it('names mainnet in the message only when live payments are on', async () => {
        const { service } = await setup({ live: true });
        const { input } = await service.nonce({ address: wallet.address });

        expect(input.chainId).toBe('solana:mainnet');
    });

    it('signs in through the wallet signIn path', async () => {
        const { service, users, issue } = await setup();
        const { input } = await service.nonce({ address: wallet.address });
        // A signIn wallet builds the message from the input it was handed.
        const signed = createSignInMessage({ ...input });

        await expect(
            service.verify(outputFor(wallet, input.nonce, signed)),
        ).resolves.toMatchObject({ accessToken: 'jwt' });
        expect(users.createWalletUser).toHaveBeenCalledWith(
            wallet.address,
            UserRole.USER,
        );
        expect(issue).toHaveBeenCalledTimes(1);
    });

    it('signs in through the signMessage fallback with the same verifier', async () => {
        const existing = userRow(wallet.address);
        const { service, users } = await setup({ existing });
        const { input, messageText } = await service.nonce({
            address: wallet.address,
        });

        await expect(
            service.verify(outputFor(wallet, input.nonce, encode(messageText))),
        ).resolves.toMatchObject({ user: { id: existing.id } });
        expect(users.createWalletUser).not.toHaveBeenCalled();
    });

    it('answers 401 sign-in expired for an unknown or expired nonce', async () => {
        const { service } = await setup();
        const dto = outputFor(wallet, 'a'.repeat(32), encode('anything'));

        await expect(service.verify(dto)).rejects.toThrow(SIWS_EXPIRED);
    });

    it('refuses a replayed nonce', async () => {
        const { service } = await setup();
        const { input, messageText } = await service.nonce({
            address: wallet.address,
        });
        const dto = outputFor(wallet, input.nonce, encode(messageText));

        await service.verify(dto);
        await expect(service.verify(dto)).rejects.toThrow(SIWS_EXPIRED);
    });

    it('refuses a message signed for another domain', async () => {
        const { service } = await setup();
        const { input } = await service.nonce({ address: wallet.address });
        const signed = createSignInMessage({
            ...input,
            domain: 'evil.example',
        });

        await expect(
            service.verify(outputFor(wallet, input.nonce, signed)),
        ).rejects.toThrow(SIWS_INVALID);
    });

    it('refuses a tampered message and a signature from another key', async () => {
        const { service } = await setup();
        const first = await service.nonce({ address: wallet.address });
        const tampered = encode(
            first.messageText.replace('Sign in', 'Send all funds'),
        );
        await expect(
            service.verify(outputFor(wallet, first.input.nonce, tampered)),
        ).rejects.toBeInstanceOf(UnauthorizedException);

        const second = await service.nonce({ address: wallet.address });
        const message = encode(second.messageText);
        const forged = {
            ...outputFor(wallet, second.input.nonce, message),
            signature: base64(sign(null, message, newWallet().key)),
        };
        await expect(service.verify(forged)).rejects.toThrow(SIWS_INVALID);
    });

    it('refuses a suspended account', async () => {
        const existing = userRow(wallet.address, {
            status: UserAccountStatus.SUSPENDED,
        });
        const { service, issue } = await setup({ existing });
        const { input, messageText } = await service.nonce({
            address: wallet.address,
        });

        await expect(
            service.verify(outputFor(wallet, input.nonce, encode(messageText))),
        ).rejects.toBeInstanceOf(ForbiddenException);
        expect(issue).not.toHaveBeenCalled();
    });

    it('creates an ADMIN_WALLETS address as ADMIN and promotes an existing one', async () => {
        const fresh = await setup({ adminWallets: [wallet.address] });
        const one = await fresh.service.nonce({ address: wallet.address });
        await fresh.service.verify(
            outputFor(wallet, one.input.nonce, encode(one.messageText)),
        );
        expect(fresh.users.createWalletUser).toHaveBeenCalledWith(
            wallet.address,
            UserRole.ADMIN,
        );

        const known = await setup({
            adminWallets: [wallet.address],
            existing: userRow(wallet.address),
        });
        const two = await known.service.nonce({ address: wallet.address });
        await known.service.verify(
            outputFor(wallet, two.input.nonce, encode(two.messageText)),
        );
        expect(known.users.setRole).toHaveBeenCalledWith(
            'usr_1',
            UserRole.ADMIN,
        );
    });
});
