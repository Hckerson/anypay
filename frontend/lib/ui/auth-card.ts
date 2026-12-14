import type { AuthCardChrome, AuthCardVariant } from "@/lib/types/auth";

const TRANSITION = "duration-(--durations-fast) ease-(--timing-functions-out)";

const LINKS = "[&_a]:font-medium [&_a]:text-primary-dark [&_a]:underline-offset-4 [&_a:hover]:underline";

const PRESS = "active:scale-(--scales-auth-press) disabled:active:scale-100 motion-reduce:active:scale-100";

export const AUTH_CANVAS = "relative isolate flex min-h-dvh w-full flex-col items-center justify-center gap-(--gaps-xl) px-(--paddings-md) py-(--margins-section-md)";

export const AUTH_BAND = "lit-field pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 opacity-70";

export const AUTH_PAGE = "w-full";

export const AUTH_PAGE_WIDTH = {
    signIn: { card: "max-w-sign-in", split: "max-w-auth-split", compact: "max-w-auth-compact" },
    signUp: { card: "max-w-sign-up", split: "max-w-auth-split", compact: "max-w-auth-compact" },
} as const satisfies Record<string, Record<AuthCardVariant, string>>;

export const AUTH_CARD = "w-full rounded-card border border-border bg-card text-card-foreground shadow-depth-2";

export const AUTH_CARD_PADDING = { card: "p-6 sm:p-8", split: "p-6", compact: "p-3.5" } as const satisfies Record<AuthCardVariant, string>;

export const authCardChrome = (variant: AuthCardVariant): AuthCardChrome => {
    const compact = variant === "compact";
    return {
        header: compact ? "mb-4" : "mb-5",
        title: compact ? "text-h6" : "text-h4",
        description: compact ? "mt-1 text-caption" : "mt-1.5 text-sm",
        body:
            variant === "split"
                ? "grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-stretch sm:gap-6"
                : "grid gap-4",
        groupGap: compact ? "gap-2.5" : "gap-(--gaps-md)",
        control: compact ? "h-control-md text-sm" : "h-10 text-sm",
        controlRadius: "rounded-lg",
        footer: compact ? "mt-4 pt-3.5" : "mt-5 pt-4",
    };
};

export const AUTH_TITLE = "text-balance text-text tracking-(--letter-spacings-heading)";

export const AUTH_DESCRIPTION = "max-w-[52ch] text-text-muted wrap-anywhere";

export const AUTH_PROVIDERS_GROUP = "m-0 grid min-w-0 content-start border-0 p-0";

export const AUTH_PROVIDER = [
    "w-full gap-2 border-0 bg-secondary px-3.5 text-text hover:bg-auth-provider-hover",
    `transition-[background-color,scale] ${TRANSITION} ${PRESS} motion-reduce:transition-none`,
    "disabled:opacity-50 data-disabled:opacity-50",
].join(" ");

export const AUTH_PROVIDER_ICON = "size-4";

export const AUTH_DIVIDER = "flex items-center gap-3 text-center text-caption text-text-muted";

export const AUTH_DIVIDER_SPLIT = "sm:flex-col sm:gap-2";

export const AUTH_DIVIDER_RULE = "flex-1 data-horizontal:w-auto";

export const AUTH_DIVIDER_RULE_SPLIT = "sm:data-horizontal:h-auto sm:data-horizontal:min-h-6 sm:data-horizontal:w-px";

export const AUTH_FIELDS = "grid content-start";

export const AUTH_FIELD = "grid gap-1.5 space-y-0";

export const AUTH_LABEL = "block select-auto";

export const AUTH_CONTROL = [
    "relative flex w-full min-w-0 items-center border border-border-dark bg-background px-3 text-text hover:border-text-muted",
    `transition-[border-color,box-shadow] ${TRANSITION}`,
    "has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-focus",
    "has-[[aria-invalid=true]]:border-error has-[[aria-invalid=true]:focus-visible]:ring-error",
    "has-disabled:cursor-not-allowed has-disabled:opacity-50",
].join(" ");

export const AUTH_PASSWORD_CONTROL = `${AUTH_CONTROL} pe-10`;

export const AUTH_TOGGLE = [
    "absolute inset-y-0 end-0 flex w-10 cursor-pointer items-center justify-center rounded-[inherit] text-text-muted",
    `transition-colors ${TRANSITION} hover:text-text`,
    "focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-(--outline-offsets-focus-inset)",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:-translate-1/2 pointer-coarse:after:min-h-touch-min pointer-coarse:after:min-w-touch-min",
].join(" ");

export const AUTH_TOGGLE_ICON = `size-4 transition-[opacity,scale] ${TRANSITION} starting:opacity-0`;

export const AUTH_TOGGLE_ICON_TRAVEL = "starting:scale-75";

export const AUTH_MESSAGE = "text-caption text-error wrap-anywhere";

export const AUTH_GUIDE = "grid gap-1 text-caption text-text-muted";

export const AUTH_REQUIREMENT = `flex items-start gap-1.5 transition-colors ${TRANSITION}`;

export const AUTH_REQUIREMENT_MET = "text-text-muted [&_svg]:text-success";

export const AUTH_REQUIREMENT_ICON = "mt-0.5 size-3.5 shrink-0";

export const AUTH_REQUIREMENT_ICON_IN = "transition-[opacity,scale] duration-(--durations-normal) ease-(--timing-functions-out) starting:opacity-0";

export const AUTH_REQUIREMENT_ICON_TRAVEL = "starting:scale-50";

export const AUTH_OPTIONS = [
    "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-caption text-text-muted",
    LINKS,
    "[&_input]:size-3.5 [&_input]:accent-primary [&_label]:inline-flex [&_label]:items-center [&_label]:gap-2",
].join(" ");

export const AUTH_CONSENT = `flex items-start gap-2 text-caption text-text-muted ${LINKS}`;

export const AUTH_CHECKBOX = "mt-px size-3.5 sm:not-pointer-coarse:size-3.5 rounded-sm before:rounded-sm [&_svg]:size-3";

export const AUTH_ERROR = [
    "rounded-lg bg-error-light px-3 py-2.5 text-caption text-error shadow-auth-error wrap-anywhere",
    "[&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4",
    "transition-[opacity,translate] duration-(--durations-normal) ease-(--timing-functions-out) starting:opacity-0",
].join(" ");

export const AUTH_ERROR_TRAVEL = "starting:-translate-y-1";

export const AUTH_VERIFICATION = [
    "grid justify-items-center gap-3 rounded-cubby-lg bg-muted px-4 py-5 text-center text-sm text-text-muted",
    "[&_strong]:font-medium [&_strong]:text-text",
    "transition-[opacity,translate] duration-(--durations-normal) ease-(--timing-functions-out) starting:opacity-0",
].join(" ");

export const AUTH_VERIFICATION_TRAVEL = "starting:translate-y-1";

export const AUTH_VERIFICATION_BADGE = "flex size-9 items-center justify-center rounded-full bg-primary-light text-primary-dark";

export const AUTH_VERIFICATION_ICON = "size-4.5";

export const AUTH_VERIFICATION_ACTION = `inline-flex h-7 cursor-pointer items-center rounded-full px-3 text-sm font-medium text-text-muted transition-colors ${TRANSITION} hover:bg-wash-hover hover:text-text`;

export const AUTH_SUBMIT = [
    "w-full gap-2 px-4",
    `transition-[filter,scale] ${TRANSITION}`,
    `hover:brightness-(--brightness-auth-hover) ${PRESS}`,
    "disabled:opacity-60 data-disabled:opacity-60",
].join(" ");

export const AUTH_SUBMIT_SPINNER = "size-4";

export const AUTH_FOOTER = `border-t border-border text-center text-caption text-text-muted ${LINKS}`;
