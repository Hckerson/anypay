import { JwtService } from '@nestjs/jwt';
import {
    UserAccountStatus,
    UserRole,
} from '../../../../generated/prisma/client';
import { PasswordUtil } from '../../../lib/password';
import type { JwtPayload } from '../../../common/security';
import {
    ACCOUNT_SUSPENDED,
    INVALID_CREDENTIALS,
} from '../../../common/enums/auth';
import { UsersService } from '../users/users.service';
import type { AuthResponse } from './types/auth.types';
import { LoginDto, RegisterDto } from './dto';
import {
    ForbiddenException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';

/** What a session is minted from; email or wallet may be missing, never both. */
export interface SessionUser {
    id: string;
    fullName: string;
    email: string | null;
    walletAddress: string | null;
    role: UserRole;
}

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly usersService: UsersService,
    ) {}

    async register(dto: RegisterDto): Promise<AuthResponse> {
        const user = await this.usersService.create(dto);
        return this.issue(user);
    }

    async login(dto: LoginDto): Promise<AuthResponse> {
        const user = await this.authenticateUser(dto.email, dto.password);
        return this.issue(user);
    }

    /** The session response for a user who has just proved who they are. */
    issue(user: SessionUser): AuthResponse {
        return {
            user: this.toAuthUser(user),
            accessToken: this.generateToken(user),
        };
    }

    private toAuthUser(user: SessionUser) {
        return {
            id: user.id,
            name: user.fullName,
            email: user.email,
            walletAddress: user.walletAddress,
            role: user.role,
        };
    }

    private generateToken(user: SessionUser): string {
        const payload: JwtPayload = {
            sub: user.id,
            email: user.email,
            walletAddress: user.walletAddress,
            role: user.role,
        };
        return this.jwtService.sign(payload);
    }

    private async authenticateUser(email: string, password: string) {
        const user = await this.usersService.findByEmail(email);
        // A wallet account has no password, so it never signs in this way.
        if (!user?.passwordHash)
            throw new UnauthorizedException(INVALID_CREDENTIALS);

        const passwordValid = await PasswordUtil.compare(
            password,
            user.passwordHash,
        );
        if (!passwordValid)
            throw new UnauthorizedException(INVALID_CREDENTIALS);
        // Only after the password matched, so the status never leaks to a guesser.
        if (user.status === UserAccountStatus.SUSPENDED)
            throw new ForbiddenException(ACCOUNT_SUSPENDED);

        return user;
    }
}
