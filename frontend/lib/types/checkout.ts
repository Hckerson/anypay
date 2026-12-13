import type { ReactNode } from "react";

export type TransactionItem = {
    id: string;
    day: string;
    merchant: string;
    category: string;
    time: string;
    amount: string | null;
    income?: boolean;
    pending?: boolean;
    reference?: string;
    account?: string;
};

export type PaymentDetail = { id: string; usdcMinor: string; account: string };

export type SurfaceRole = "background" | "background-alt" | "background-muted";

export type AccentRole = "primary" | "accent" | "highlight" | "success" | "warning" | "error" | "info";

export type TransactionGroup = { day: string; net: string | null; items: TransactionItem[] };

export type TransactionLabels = {
    pending: string;
    reference: string;
    account: string;
    copy: string;
    copied: string;
    announceCopied: string;
    details: (merchant: string) => string;
};

export type PayMethodIcon = "card" | "bank" | "wallet" | "voucher";

export type PayMethod = {
    id: string;
    label: string;
    description?: string;
    detail?: ReactNode;
    badge?: ReactNode;
    icon?: PayMethodIcon;
    content?: ReactNode;
    disabled?: boolean;
};

export type StepperStep = { id: string; title: string; content: ReactNode };

export type StepperLabels = { back: string; next: string; finish: string; goTo: (index: number, title: string) => string };

export type SplitItem = { id: string; label: string };

export type SplitLabels = {
    remainingText: string;
    overText: string;
    doneText: string;
    zeroText: string;
    giveRestLabel: string;
    takeOverLabel: string;
    scaleLabel: string;
    evenLabel: string;
};

export type FieldValidationState = "idle" | "checking" | "passed" | "warning" | "failed";

export type ChipTone = "warning" | "failed" | "neutral" | "passed";

export type QrIssueId = "hidden" | "local" | "staging" | "http" | "dense" | "too-long";

export type QrIssue = {
    id: QrIssueId;
    tone: "warning" | "danger";
    message: string;
    fix?: { label: string; value: string };
};

export type QrCode = { version: number; size: number; mask: number; modules: boolean[][] };

export type CalloutTone = "neutral" | "success" | "warning" | "danger";

export type StoreLink = { label: string; href: string };

export type HandoffSession = { title: string; detail: string };
