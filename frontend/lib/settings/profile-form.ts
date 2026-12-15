import { SITE_URL } from "@/lib/constants";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { EMAIL_INVALID, NAME_REQUIRED } from "@/lib/settings/constants";
import { PROFILE_COPY, PROFILE_ERRORS } from "@/lib/settings/profile-copy";
import { DEFAULT_PREFS, USERNAME_MAX_LENGTH } from "@/lib/settings/region";
import type { LocalPrefs, ProfileErrors, ProfileField, ProfileSectionId, ProfileValues } from "@/lib/types/settings";
import type { ProfileInput } from "@/lib/validations/profile";

const USERNAME_PATTERN = /^[a-z0-9-]{3,24}$/;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PHONE_PATTERN = /^\+?[\d\s().-]+$/;

const PHONE_MIN_DIGITS = 7;

const FIELD_ORDER: ProfileField[] = ["photo", "name", "username", "title", "bio", "email", "phone"];

export const PROFILE_HOST = `${new URL(SITE_URL).host}/`;

export const SECTION_KEYS: Record<ProfileSectionId, ProfileField[]> = {
    profile: ["photo", "name", "username", "title", "bio"],
    contact: ["email", "phone", "showEmail"],
    region: ["language", "timeZone", "weekStart", "timeFormat"],
};

export const FIELD_SECTION = Object.fromEntries(
    Object.entries(SECTION_KEYS).flatMap(([section, fields]) => fields.map((field) => [field, section])),
) as Record<ProfileField, ProfileSectionId>;

export const SERVER_KEYS: ProfileField[] = ["name", "email", "phone", "bio"];

export const LOCAL_KEYS = Object.keys(DEFAULT_PREFS) as (keyof LocalPrefs)[];

const phoneErrorOf = (phone: string) => {
    const trimmed = phone.trim();
    if (trimmed.length === 0) return null;
    const digitCount = trimmed.replace(/\D/g, "").length;
    return PHONE_PATTERN.test(trimmed) && digitCount >= PHONE_MIN_DIGITS ? null : PROFILE_ERRORS.phone;
};

export const errorsOf = (values: ProfileValues, emailRequired = true): ProfileErrors => {
    const errors: ProfileErrors = {};
    const email = values.email.trim();
    const phoneError = phoneErrorOf(values.phone);
    if (values.name.trim().length === 0) errors.name = NAME_REQUIRED;
    if (!USERNAME_PATTERN.test(values.username)) errors.username = PROFILE_ERRORS.username;
    if (email.length === 0) {
        if (emailRequired) errors.email = PROFILE_ERRORS.emailMissing;
    } else if (!EMAIL_PATTERN.test(email)) errors.email = EMAIL_INVALID;
    if (phoneError) errors.phone = phoneError;
    return errors;
};

export const firstErrorFieldOf = (errors: ProfileErrors) => FIELD_ORDER.find((field) => Boolean(errors[field])) ?? null;

export const errorCountOf = (errors: ProfileErrors) => Object.values(errors).filter(Boolean).length;

export const withoutError = (errors: ProfileErrors, field: ProfileField) => {
    if (!errors[field]) return errors;
    const next = { ...errors };
    delete next[field];
    return next;
};

export const changedKeysOf = <Values extends Record<string, unknown>>(saved: Values, draft: Values) =>
    Object.keys(saved).filter((key) => !Object.is(saved[key], draft[key]));

export const hasChangeIn = (changedKeys: string[], sectionKeys: string[]) => sectionKeys.some((key) => changedKeys.includes(key));

export const pageAddressOf = (username: string) => `${PROFILE_HOST}${username.trim() || PROFILE_COPY.usernamePlaceholder}`;

export const emailLineOf = (isChanged: boolean) => (isChanged ? PROFILE_COPY.emailChangedLine : PROFILE_COPY.emailLine);

export const unsetLineOf = (savedValue: string, line: string) => (savedValue.trim() ? line : `${PROFILE_COPY.notSet}. ${line}`);

export const usernameFrom = (email: string) =>
    email
        .split("@")[0]
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .slice(0, USERNAME_MAX_LENGTH);

export const profileValuesOf = (user: UserResponseDto, prefs: LocalPrefs | null): ProfileValues => {
    const stored = prefs ?? DEFAULT_PREFS;
    return {
        ...stored,
        photo: stored.photo || user.avatar || "",
        username: stored.username || usernameFrom(user.email ?? user.walletAddress ?? ""),
        name: user.fullName,
        email: user.email ?? "",
        phone: user.phoneNumber ?? "",
        bio: user.bio ?? "",
    };
};

export const profileInputOf = (values: ProfileValues): ProfileInput => ({
    fullName: values.name.trim(),
    email: values.email.trim() || undefined,
    phoneNumber: values.phone.trim(),
    bio: values.bio,
});

export const localPrefsOf = (values: ProfileValues): LocalPrefs =>
    Object.fromEntries(LOCAL_KEYS.map((key) => [key, values[key]])) as LocalPrefs;

export const savedFromUser = (values: ProfileValues, user: UserResponseDto): ProfileValues => ({
    ...values,
    name: user.fullName,
    email: user.email ?? "",
    phone: user.phoneNumber ?? "",
    bio: user.bio ?? "",
});
