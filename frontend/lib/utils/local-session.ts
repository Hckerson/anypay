import { LOCAL_SESSION_DEFAULT_ROLE, LOCAL_SESSION_IDENTITY, LOCAL_SESSION_LIFETIME_S } from "@/lib/auth/constants";
import type { SessionPayload } from "@/lib/utils/verify-session-token";

const ROLES = ["ADMIN", "USER"] as const;

type Role = (typeof ROLES)[number];

const isRole = (value: string | undefined): value is Role => ROLES.some((role) => role === value);

export const authIsOff = () => process.env.NODE_ENV === "development";

export const localSession = (): SessionPayload => {
    const now = Math.floor(Date.now() / 1000);
    const wanted = process.env.LOCAL_SESSION_ROLE;
    return {
        ...LOCAL_SESSION_IDENTITY,
        role: isRole(wanted) ? wanted : LOCAL_SESSION_DEFAULT_ROLE,
        iat: now,
        exp: now + LOCAL_SESSION_LIFETIME_S,
    };
};
