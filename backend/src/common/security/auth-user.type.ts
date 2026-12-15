import { UserRole } from '../../../generated/prisma/enums';

export interface JwtPayload {
    /** Null for a wallet account (SIWS), which has no email. */
    email: string | null;
    walletAddress: string | null;
    sub: string;
    role: UserRole;
    /** Issued-at, in whole seconds; set by the signer. */
    iat?: number;
}

export interface AuthUser {
    id: string;
    name: string;
    email: string | null;
    walletAddress?: string | null;
    role: UserRole;
}
