import type { WalletSignInState } from "@/lib/wallet/connect-copy";

export type SignInState = {
    email: string;
    message: string;
    errors: Record<string, string>;
    retryAfter?: number;
};

export type RegisterValues = {
    fullName: string;
    email: string;
    phoneNumber: string;
};

export type RegisterOutcome = "exists" | "unsigned" | "failed" | "verification";

export type RegisterState = {
    values: RegisterValues;
    message: string;
    outcome: RegisterOutcome | null;
    errors: Record<string, string>;
};

export type AuthCardVariant = "card" | "split" | "compact";

export type AuthCardStatus = "idle" | "submitting" | "error" | "verification";

export type AuthCardChrome = {
    header: string;
    title: string;
    description: string;
    body: string;
    groupGap: string;
    control: string;
    controlRadius: string;
    footer: string;
};

export type AuthProviderId = "sso" | "github";

export type WalletSignInResult =
    | { ok: true; home: string }
    | { ok: false; state: Exclude<WalletSignInState, "idle" | "pending" | "unsupported" | "rejected">; retryAfter?: number };
