import { ConfigService } from '@nestjs/config';
import { UserAccountStatus } from '../../../../../generated/prisma/enums';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service';
import type { AuthUser, JwtPayload } from '../../../../common/security';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import {
    JWT_ALGORITHM,
    publicKeyFrom,
} from '../../../../common/config/jwt-keys';
import { MS_PER_SECOND } from '../../../../common/enums/auth';

/** A token minted before the last password change belongs to a session that change ended. */
const issuedBeforePasswordChange = (
    payload: JwtPayload,
    passwordChangedAt: Date | null,
): boolean =>
    passwordChangedAt !== null &&
    (payload.iat ?? 0) * MS_PER_SECOND < passwordChangedAt.getTime();

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        configService: ConfigService,
        private readonly usersService: UsersService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: publicKeyFrom(configService),
            algorithms: [JWT_ALGORITHM],
        });
    }

    async validate(payload: JwtPayload): Promise<AuthUser> {
        const user = await this.usersService.findSessionUser(payload.sub);
        // The row is read anyway, so a suspension or password change takes effect on the next request at no extra cost.
        if (
            !user ||
            user.status === UserAccountStatus.SUSPENDED ||
            issuedBeforePasswordChange(payload, user.passwordChangedAt)
        )
            throw new UnauthorizedException();
        return {
            id: user.id,
            role: user.role,
            email: user.email,
            walletAddress: user.walletAddress,
            name: user.fullName,
        };
    }
}
