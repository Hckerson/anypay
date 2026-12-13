import type { SafetyLevel } from "@/lib/contract/schemas";
import type { CalloutTone, SplitLabels, StepperLabels, TransactionLabels } from "@/lib/types";

export const PROGRESS_COPY: TransactionLabels & {
    payment: (index: number) => string;
    today: string;
    yesterday: string;
    noPayments: string;
} = {
    pending: "Pending",
    reference: "Transaction",
    account: "Paid with",
    copy: "Copy",
    copied: "Copied",
    announceCopied: "Reference copied",
    details: (merchant) => `${merchant} details`,
    payment: (index) => `Payment ${index}`,
    today: "Today",
    yesterday: "Yesterday",
    noPayments: "No payments yet. The bill is waiting for payment.",
};

export const HANDOFF_COPY = {
    eyebrow: "Pay from your phone",
    title: "Open this bill in your wallet app",
    subtitle: "Scan the code with your phone. The bill opens in your wallet's browser, ready to pay.",
    steps: ["Open the camera on your phone", "Point it at the code", "Tap the link to open the bill"],
    phoneLabel: "Phone number",
    placeholder: "Or text me the link: +234 801 234 5678",
    send: "Send link",
    invalid: "Enter a full phone number, including the country code.",
    sent: (last: string) => `Link sent to the number ending in ${last}.`,
    privacy: "We only use your number to send this link.",
    refreshIn: "Code refreshes in",
    kicker: "Ready in your wallet",
    phoneAction: "Pay here",
    qrLabel: (url: string) => `QR code that opens ${url}`,
} as const;

export const HANDOFF_MIN_DIGITS = 7;

export const HANDOFF_REFRESH_SECONDS = 0;

export const SAFETY_BADGE: Record<SafetyLevel, string> = {
    SAFE: "Safe",
    CAUTION: "Caution",
    RISKY: "Risky",
    UNKNOWN: "Unknown",
};

export const TOKEN_CHOICE_COPY = {
    suggested: "Suggested",
    feeCovered: "Network fee covered",
    held: (amount: string) => `${amount} held`,
} as const;

export const CALLOUT_SAID: Record<CalloutTone, string> = {
    neutral: "",
    success: "Success: ",
    warning: "Warning: ",
    danger: "Error: ",
};

export const CALLOUT_DISMISS = "Dismiss";

export const SAFETY_DETAIL_COPY = {
    noWarning: "No warning applied to this token.",
    rules: (version: number, source: string) => `Rules v${version} · ${source}`,
    reasons: (count: number) => `${count} ${count === 1 ? "reason" : "reasons"}`,
    back: "Back to tokens",
    retry: "Try again",
} as const;

export const SAFETY_CALLOUT_TONE: Record<SafetyLevel, CalloutTone> = {
    SAFE: "success",
    CAUTION: "warning",
    RISKY: "danger",
    UNKNOWN: "neutral",
};

export const SPLIT_DEFAULTS: { label: string; locale: string; labels: SplitLabels } = {
    label: "Split",
    locale: "en-IN",
    labels: {
        remainingText: "{amount} left to assign",
        overText: "Over by {amount}.",
        doneText: "All {total} assigned",
        zeroText: "{labels} would get nothing.",
        giveRestLabel: "Give the remaining {amount} to {label}",
        takeOverLabel: "Take the extra {amount} from {label}",
        scaleLabel: "Scale down to fit",
        evenLabel: "Split evenly",
    },
};

export const DUST_PLAN_LABEL = "Dust plan";

export const SPLIT_LOCALE = "en-US";

export const STEPPER_COPY: StepperLabels = {
    back: "Back",
    next: "Next",
    finish: "Finish",
    goTo: (index, title) => `Go to step ${index}: ${title}`,
};

export const SEND_STEPS = {
    approve: "Approve",
    send: "Send",
    confirm: "Confirm",
    done: "Done",
} as const;
