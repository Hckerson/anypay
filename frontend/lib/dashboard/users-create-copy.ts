import { PASSWORD_RULES, REGISTER_FIELDS } from "@/lib/auth/constants";

export const USERS_CREATE_COPY = {
    open: "Create user",
    title: "Create user",
    description: "They can sign in with this email and password right away.",
    close: "Close",
    fields: {
        fullName: { ...REGISTER_FIELDS.fullName, label: "Full name" },
        email: { ...REGISTER_FIELDS.email, label: "Email" },
        password: REGISTER_FIELDS.password,
        phoneNumber: REGISTER_FIELDS.phoneNumber,
    },
    placeholders: { fullName: "Ada Obi", email: "name@company.com", phoneNumber: "+234 800 000 0000" },
    passwordHint: `${PASSWORD_RULES.minimum}, ${PASSWORD_RULES.numberOrSymbol.toLowerCase()}.`,
    role: "Role",
    roleNote: { ADMIN: "Admins can manage every user", USER: "Members only see their own bills" },
    cancel: "Cancel",
    submit: "Create user",
    exists: "A user with this email already exists.",
    failed: "We couldn't create this user. Try again.",
} as const;

export const USERS_LIVE = {
    results: (n: number) => `${n} ${n === 1 ? "user" : "users"} found`,
    page: (page: number, count: number) => `Page ${page} of ${count}`,
} as const;
