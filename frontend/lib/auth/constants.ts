import { Building06Icon, SourceCodeIcon } from "@hugeicons/core-free-icons";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/constants";
import type { AuthCardVariant, AuthProviderId } from "@/lib/types/auth";

export const AUTH_PAGE_VARIANT: AuthCardVariant = "card";

export const AUTH_PROVIDERS: { id: AuthProviderId; label: string; icon: typeof Building06Icon }[] = [
    { id: "sso", label: "Continue with SSO", icon: Building06Icon },
    { id: "github", label: "Continue with GitHub", icon: SourceCodeIcon },
];

export const AUTH_ICON_STROKE = 1.8;

export const AUTH_DIVIDER_SPLIT_LABEL = "or";

export const SIGN_IN_TITLE = "Welcome back";

export const SIGN_IN_DESCRIPTION = "Sign in to continue to your workspace.";

export const SIGN_IN_FIELDS = {
    email: { label: "Email", autoComplete: "username", type: "email" },
    password: { label: "Password", autoComplete: "current-password", type: "password" },
} as const;

export const SIGN_IN_LABEL = "Sign in";

export const EMAIL_REQUIRED = "Enter a valid email address";

export const PASSWORD_REQUIRED = "Enter your password";

export const NEXT_PARAM = "next";

export const EMAIL_PARAM = "email";

export const REMEMBER_FIELD = "remember";

export const SHOW_PASSWORD_LABEL = "Show password";

export const SIGN_IN_COPY = {
    providers: "Sign-in providers",
    divider: "or continue with email",
    submitting: "Signing in…",
    retry: "Try again",
    remember: "Remember me",
    forgot: "Forgot password?",
    newHere: "New here?",
    register: "Create an account",
    throttled: (seconds?: number) =>
        seconds
            ? `Too many attempts. Try again in ${seconds} seconds.`
            : "Too many attempts. Wait a moment and try again.",
    offline: "We couldn't reach AnyPay. Check your connection and try again.",
    summary: "Fix these to sign in",
} as const;

export const REGISTER_TITLE = "Create account";

export const REGISTER_DESCRIPTION = "Make an AnyPay account to send bills and track payments.";

export const REGISTER_FIELDS = {
    fullName: { label: "Name", autoComplete: "name", type: "text" },
    email: { label: "Work email", autoComplete: "email", type: "email" },
    password: { label: "Password", autoComplete: "new-password", type: "password" },
    phoneNumber: { label: "Phone (optional)", autoComplete: "tel", type: "tel" },
} as const;

export const TERMS_FIELD = "terms";

export const FULL_NAME_REQUIRED = "Enter your full name";

export const CONSENT_REQUIRED = "Agree to the Terms and Privacy Policy";

export const REGISTER_COPY = {
    heading: "Create your account",
    description: "Start with SSO or use your work email.",
    providers: "Sign-up providers",
    divider: "or create with email",
    consentStart: "I agree to the",
    terms: "Terms",
    consentJoin: "and",
    privacy: "Privacy Policy",
    consentEnd: ".",
    submit: "Create account",
    submitting: "Creating account…",
    retry: "Try again",
    haveAccount: "Already have an account?",
    signIn: "Sign in",
    exists: "An account with this email already exists.",
    existsAction: "Sign in instead",
    unsigned: "Sign in to continue.",
    unsignedAction: "Go to sign in",
    summary: "Fix these to create your account",
} as const;

export const VERIFICATION_COPY = {
    heading: "Check your inbox",
    description: (email: string) => `We sent a verification link to ${email}.`,
    body: "Open the link to finish creating your account.",
    another: "Use another email",
} as const;

export const PASSWORD_GUIDE_LABEL = "Password requirements";

export const PASSWORD_RULES = {
    minimum: `At least ${PASSWORD_MIN_LENGTH} characters`,
    numberOrSymbol: "One number or symbol",
    maximum: `No more than ${PASSWORD_MAX_LENGTH} characters`,
} as const;

export const PASSWORD_NUMBER_OR_SYMBOL = /[\d\W]/;

export const PASSWORD_RULE_MET = "Met:";

export const PASSWORD_RULE_UNMET = "Not met:";

export const LOCAL_SESSION_IDENTITY = { sub: "local-dev", email: "local@anypay.dev" } as const;

export const LOCAL_SESSION_DEFAULT_ROLE = "ADMIN";

export const LOCAL_SESSION_LIFETIME_S = 60 * 60 * 24;
