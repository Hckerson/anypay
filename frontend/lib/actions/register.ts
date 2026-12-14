"use server";
import { redirect } from "next/navigation";
import {
    CONFLICT_STATUS,
    postAuth,
    retryAfterSeconds,
    saveSession,
    THROTTLED_STATUS,
} from "@/lib/auth/session-cookie";
import { CONSENT_REQUIRED, REGISTER_COPY, SIGN_IN_COPY, TERMS_FIELD } from "@/lib/auth/constants";
import { SESSION_UNAVAILABLE } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import { SETTINGS_ROUTE } from "@/lib/dashboard/constants";
import type { RegisterState, RegisterValues } from "@/lib/types/auth";
import { refusalMessage } from "@/lib/utils/action-result";
import { fieldErrors } from "@/lib/utils/field-errors";
import { readJson } from "@/lib/api-server";
import { readSession } from "@/lib/utils/session";
import { signUpSchema } from "@/lib/validations/auth";

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

const refused = (
    values: RegisterValues,
    message: string,
    outcome: RegisterState["outcome"],
): RegisterState => ({ values, message, outcome, errors: {} });

export const register = async (
    _previous: RegisterState,
    form: FormData,
): Promise<RegisterState> => {
    const values = {
        fullName: text(form, "fullName"),
        email: text(form, "email"),
        phoneNumber: text(form, "phoneNumber"),
    };
    const account = signUpSchema.safeParse({
        ...values,
        password: text(form, "password"),
    });
    const consented = form.get(TERMS_FIELD) !== null;
    if (!account.success || !consented)
        return {
            values,
            message: "",
            outcome: null,
            errors: {
                ...(account.success ? {} : fieldErrors(account.error)),
                ...(consented ? {} : { [TERMS_FIELD]: CONSENT_REQUIRED }),
            },
        };

    const upstream = await postAuth(routes.authRegister(), account.data);
    if (!upstream) return refused(values, SIGN_IN_COPY.offline, "failed");
    if (upstream.status === CONFLICT_STATUS)
        return refused(values, REGISTER_COPY.exists, "exists");
    if (upstream.status === THROTTLED_STATUS)
        return refused(
            values,
            SIGN_IN_COPY.throttled(retryAfterSeconds(upstream)),
            "failed",
        );
    if (!upstream.ok)
        return refused(
            values,
            refusalMessage(await readJson(upstream)),
            "failed",
        );

    const session = await readSession(upstream);
    if (!session) return refused(values, SESSION_UNAVAILABLE, "unsigned");

    await saveSession(session.accessToken);
    redirect(SETTINGS_ROUTE);
};
