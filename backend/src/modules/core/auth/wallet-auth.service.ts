import { randomBytes } from 'node:crypto';
import {
    ConflictException,
    ForbiddenException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    createSignInMessageText,
    verifySignIn,
} from '@solana/wallet-standard-util';
import {
    Network,
    UserAccountStatus,
    UserRole,
} from '../../../../generated/prisma/enums';
import type { User } from '../../../../generated/prisma/client';
import { CacheService } from '../../../common/cache/cache.service';
import {
    ACCOUNT_SUSPENDED,
    SIWS_EXPIRED,
    SIWS_INVALID,
    SIWS_KEY_PREFIX,
    SIWS_NONCE_BYTES,
    SIWS_STATEMENT,
    SIWS_TTL_SECONDS,
    SIWS_VERSION,
} from '../../../common/enums/auth';
import { SOLANA_CHAIN_ID } from '../../../common/enums/solana';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import type { AuthResponse } from './types/auth.types';
import type {
    SiwsInputDto,
    WalletNonceDto,
    WalletNonceResponseDto,
    WalletVerifyDto,
} from './dto';

const keyOf = (nonce: string) => `${SIWS_KEY_PREFIX}${nonce}`;

const bytesOf = (base64: string) =>
    new Uint8Array(Buffer.from(base64, 'base64'));

/**
 * Sign In With Solana. The server builds the whole sign-in input and keeps it
 * for five minutes under its nonce; verify takes it back exactly once and
 * checks the wallet's output against that stored copy, never the client's.
 * A wallet without `signIn` signs `messageText` with `signMessage`: those bytes
 * are a valid SIWS message, so the one verifier covers both paths.
 */
@Injectable()
export class WalletAuthService {
    private readonly domain: string;
    private readonly uri: string;
    private readonly adminWallets: ReadonlySet<string>;
    /** The network this deployment serves: mainnet when live payments are on, devnet otherwise. */
    private readonly chainId: string;

    constructor(
        config: ConfigService,
        private readonly cache: CacheService,
        private readonly usersService: UsersService,
        private readonly authService: AuthService,
    ) {
        const frontend = new URL(config.getOrThrow<string>('FRONTEND_URL'));
        this.domain = frontend.host;
        this.uri = frontend.origin;
        this.adminWallets = new Set(
            config.get<string[]>('ADMIN_WALLETS') ?? [],
        );
        this.chainId =
            SOLANA_CHAIN_ID[
                config.getOrThrow<boolean>('LIVE_ENABLED')
                    ? Network.MAINNET
                    : Network.DEVNET
            ];
    }

    async nonce({ address }: WalletNonceDto): Promise<WalletNonceResponseDto> {
        const now = Date.now();
        const input: SiwsInputDto = {
            domain: this.domain,
            address,
            statement: SIWS_STATEMENT,
            uri: this.uri,
            version: SIWS_VERSION,
            chainId: this.chainId,
            nonce: randomBytes(SIWS_NONCE_BYTES).toString('hex'),
            issuedAt: new Date(now).toISOString(),
            expirationTime: new Date(
                now + SIWS_TTL_SECONDS * 1000,
            ).toISOString(),
        };
        await this.cache.setJson(keyOf(input.nonce), input, SIWS_TTL_SECONDS);
        return { input, messageText: createSignInMessageText(input) };
    }

    async verify(dto: WalletVerifyDto): Promise<AuthResponse> {
        const input = await this.cache.takeJson<SiwsInputDto>(keyOf(dto.nonce));
        if (!input || Date.parse(input.expirationTime) <= Date.now()) {
            throw new UnauthorizedException(SIWS_EXPIRED);
        }

        const valid =
            input.address === dto.address &&
            verifySignIn(input, {
                account: {
                    address: dto.address,
                    publicKey: bytesOf(dto.publicKey),
                    chains: [],
                    features: [],
                },
                signedMessage: bytesOf(dto.signedMessage),
                signature: bytesOf(dto.signature),
            });
        if (!valid) throw new UnauthorizedException(SIWS_INVALID);

        const user = await this.userFor(dto.address);
        if (user.status === UserAccountStatus.SUSPENDED) {
            throw new ForbiddenException(ACCOUNT_SUSPENDED);
        }
        return this.authService.issue(user);
    }

    /** The wallet's account, created on first sign-in; ADMIN_WALLETS addresses are promoted. */
    private async userFor(address: string): Promise<User> {
        const role = this.adminWallets.has(address)
            ? UserRole.ADMIN
            : UserRole.USER;
        const existing = await this.usersService.findByWalletAddress(address);
        if (!existing) return this.createOnce(address, role);
        if (role === UserRole.ADMIN && existing.role !== UserRole.ADMIN) {
            return this.usersService.setRole(existing.id, UserRole.ADMIN);
        }
        return existing;
    }

    /** Two first sign-ins racing: the loser reads the row the winner created. */
    private async createOnce(address: string, role: UserRole): Promise<User> {
        try {
            return await this.usersService.createWalletUser(address, role);
        } catch (error) {
            if (!(error instanceof ConflictException)) throw error;
            const created =
                await this.usersService.findByWalletAddress(address);
            if (!created) throw error;
            return created;
        }
    }
}
