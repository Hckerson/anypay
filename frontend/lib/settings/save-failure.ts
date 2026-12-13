import { SIGNED_OUT_MESSAGE } from "@/lib/dashboard/constants";
import { PROFILE_COPY, PROFILE_ERRORS } from "@/lib/settings/profile-copy";
import type { ProfileField } from "@/lib/types/settings";
import { ActionError } from "@/lib/utils/action-error";

export class PrefsStorageError extends Error {}

export type SaveFailure = { kind: "field"; field: ProfileField; message: string } | { kind: "signedOut" | "form"; message: string };

const FORBIDDEN = 403;

const CONFLICT = 409;

const UNAUTHORIZED = 401;

export const saveFailureOf = (error: unknown): SaveFailure => {
    if (error instanceof PrefsStorageError) return { kind: "field", field: "photo", message: PROFILE_COPY.photoStorage };
    if (!(error instanceof ActionError)) return { kind: "form", message: PROFILE_ERRORS.saveFailed };
    if (error.status === CONFLICT) return { kind: "field", field: "email", message: PROFILE_ERRORS.emailTaken };
    if (error.status === UNAUTHORIZED) return { kind: "signedOut", message: SIGNED_OUT_MESSAGE };
    if (error.status === FORBIDDEN) return { kind: "form", message: PROFILE_ERRORS.ownProfileOnly };
    return { kind: "form", message: PROFILE_ERRORS.saveFailed };
};
