"use server";
import { readJson } from "@/lib/api-server";
import {
    postAuth,
    retryAfterSeconds,
    saveSession,
    THROTTLED_STATUS,
} from "@/lib/auth/session-cookie";
import { routes } from "@/lib/contract/routes";
import type { WalletVerifyDto } from "@/lib/contract/schemas";
import { ROLE_HOME } from "@/lib/dashboard/constants";
import type { WalletSignInResult } from "@/lib/types/auth";
import { readSession } from "@/lib/utils/session";
import { walletVerifySchema } from "@/lib/validations/wallet-sign-in";
import { SIGN_IN_STATE } from "@/lib/wallet/connect-copy";

const UNAUTHORIZED_STATUS = 401;

const FORBIDDEN_STATUS = 403;

const EXPIRED_HINT = /expired/i;

const messageOf = (body: unknown): string =>
    typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
        ? body.message
        : "";

export const walletSignIn = async (
    input: WalletVerifyDto,
): Promise<WalletSignInResult> => {
    const parsed = walletVerifySchema.safeParse(input);
    if (!parsed.success) return { ok: false, state: SIGN_IN_STATE.failed };

    const upstream = await postAuth(routes.authWalletVerify(), parsed.data);
    if (!upstream) return { ok: false, state: SIGN_IN_STATE.failed };

    if (upstream.status === THROTTLED_STATUS) {
        return {
            ok: false,
            state: SIGN_IN_STATE.throttled,
            retryAfter: retryAfterSeconds(upstream),
        };
    }
    if (upstream.status === FORBIDDEN_STATUS) {
        return { ok: false, state: SIGN_IN_STATE.suspended };
    }
    if (upstream.status === UNAUTHORIZED_STATUS) {
        const expired = EXPIRED_HINT.test(messageOf(await readJson(upstream)));
        return {
            ok: false,
            state: expired ? SIGN_IN_STATE.expired : SIGN_IN_STATE.failed,
        };
    }

    const session = await readSession(upstream);
    if (!session) return { ok: false, state: SIGN_IN_STATE.failed };

    await saveSession(session.accessToken);
    return { ok: true, home: ROLE_HOME[session.user.role] };
};
