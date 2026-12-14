"use server";
import { redirect } from "next/navigation";
import {
    postAuth,
    retryAfterSeconds,
    saveSession,
    THROTTLED_STATUS,
} from "@/lib/auth/session-cookie";
import {
    NEXT_PARAM,
    REMEMBER_FIELD,
    SIGN_IN_COPY,
} from "@/lib/auth/constants";
import { INVALID_CREDENTIALS } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import type { SignInState } from "@/lib/types/auth";
import { fieldErrors } from "@/lib/utils/field-errors";
import { safeNext } from "@/lib/utils/safe-next";
import { readSession } from "@/lib/utils/session";
import { signInSchema } from "@/lib/validations/auth";

export const signIn = async (
    _previous: SignInState,
    form: FormData,
): Promise<SignInState> => {
    const email = String(form.get("email") ?? "");
    const credentials = signInSchema.safeParse({
        email,
        password: form.get("password") ?? "",
    });
    if (!credentials.success)
        return { email, message: "", errors: fieldErrors(credentials.error) };

    const upstream = await postAuth(routes.authLogin(), credentials.data);
    if (!upstream)
        return { email, message: SIGN_IN_COPY.offline, errors: {} };

    if (upstream.status === THROTTLED_STATUS) {
        const retryAfter = retryAfterSeconds(upstream);
        return {
            email,
            message: SIGN_IN_COPY.throttled(retryAfter),
            errors: {},
            retryAfter,
        };
    }

    const session = await readSession(upstream);
    if (!session) return { email, message: INVALID_CREDENTIALS, errors: {} };

    await saveSession(
        session.accessToken,
        form.get(REMEMBER_FIELD) !== null,
    );
    redirect(safeNext(form.get(NEXT_PARAM)));
};
