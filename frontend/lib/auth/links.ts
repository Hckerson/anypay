import { EMAIL_PARAM } from "@/lib/auth/constants";
import { LOGIN_ROUTE, REGISTER_ROUTE } from "@/lib/constants";
import type { ErrorSummaryItem } from "@/lib/types/form";

const withEmail = (route: string, email: string) =>
    email.trim()
        ? `${route}?${new URLSearchParams({ [EMAIL_PARAM]: email.trim() })}`
        : route;

export const loginHref = (email = "") => withEmail(LOGIN_ROUTE, email);

export const registerHref = (email = "") => withEmail(REGISTER_ROUTE, email);

export const firstParam = (value: string | string[] | undefined): string =>
    (Array.isArray(value) ? value[0] : value) ?? "";

export const summaryItems = (
    errors: Record<string, string>,
    ids: Record<string, string>,
): ErrorSummaryItem[] =>
    Object.entries(ids).flatMap(([field, id]) =>
        errors[field] ? [{ id, message: errors[field] }] : [],
    );
