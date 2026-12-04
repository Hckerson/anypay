"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backendFetch } from "@/lib/api-server";
import { NEXT_PARAM } from "@/lib/auth/constants";
import { INVALID_CREDENTIALS, SESSION_COOKIE } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import type { SignInState } from "@/lib/types/auth";
import { fieldErrors } from "@/lib/utils/field-errors";
import { safeNext } from "@/lib/utils/safe-next";
import { readSession, SESSION_COOKIE_OPTIONS } from "@/lib/utils/session";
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

    const session = await readSession(
        await backendFetch(routes.authLogin(), {
            method: "POST",
            body: JSON.stringify(credentials.data),
        }),
    );
    if (!session) return { email, message: INVALID_CREDENTIALS, errors: {} };

    (await cookies()).set(
        SESSION_COOKIE,
        session.accessToken,
        SESSION_COOKIE_OPTIONS,
    );
    redirect(safeNext(form.get(NEXT_PARAM)));
};
