import {
    Alert02Icon,
    Cancel01Icon,
    CancelCircleIcon,
    CheckmarkCircle02Icon,
    InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { HTMLAttributes, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CALLOUT_DISMISS, CALLOUT_SAID } from "@/lib/pay/checkout-copy";
import type { CalloutTone } from "@/lib/types";
import { CALLOUT_ACTION, CALLOUT_CLOSE, CALLOUT_CLOSE_AT, CALLOUT_COLOR, CALLOUT_COLS, CALLOUT_ICON, CALLOUT_SURFACE } from "@/lib/ui/callout";
import { cn } from "@/lib/utils/cn";

const ICON: Record<CalloutTone, typeof InformationCircleIcon> = {
    neutral: InformationCircleIcon,
    success: CheckmarkCircle02Icon,
    warning: Alert02Icon,
    danger: CancelCircleIcon,
};

type CalloutProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
    title: ReactNode;
    description?: ReactNode;
    tone?: CalloutTone;
    icon?: ReactNode;
    action?: ReactNode;
    onDismiss?: () => void;
    dismissLabel?: string;
    live?: boolean;
    className?: string;
};

export function Callout({ title, description, tone = "neutral", icon, action, onDismiss, dismissLabel = CALLOUT_DISMISS, live = false, className, ...rest }: CalloutProps) {
    const role = live ? (tone === "danger" ? "alert" : "status") : "note";
    const layout = action ? "action" : "plain";
    return (
        <div role={role} className={cn("@container", className)} {...rest}>
            <div className={cn(CALLOUT_SURFACE, CALLOUT_COLS[layout])}>
                <span className={cn(CALLOUT_ICON, CALLOUT_COLOR[tone])}>
                    {icon ?? <HugeiconsIcon icon={ICON[tone]} strokeWidth={1.8} aria-hidden />}
                </span>
                <div className="min-w-0">
                    <p className="m-0 text-base font-medium text-text">
                        {CALLOUT_SAID[tone] ? <span className="sr-only">{CALLOUT_SAID[tone]}</span> : null}
                        {title}
                    </p>
                    {description ? <p className="m-0 mt-1 text-sm text-text-secondary">{description}</p> : null}
                </div>
                {action ? <div className={CALLOUT_ACTION}>{action}</div> : null}
                {onDismiss ? (
                    <div className={cn("row-start-1 flex h-[1lh] items-center text-base", CALLOUT_CLOSE_AT[layout])}>
                        <Button size="icon-sm" variant="ghost" aria-label={dismissLabel} className={CALLOUT_CLOSE} onClick={onDismiss}>
                            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.8} aria-hidden />
                        </Button>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
