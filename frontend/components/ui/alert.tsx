"use client";

import {
    Children,
    isValidElement,
    useCallback,
    useMemo,
    useState,
    type ComponentProps,
    type ReactNode,
} from "react";

import { AlertActions } from "@/components/ui/alert-actions";
import { AlertClose } from "@/components/ui/alert-close";
import { AlertContext } from "@/components/ui/alert-context";
import { AlertDescription } from "@/components/ui/alert-description";
import { AlertDetails } from "@/components/ui/alert-details";
import { AlertIcon } from "@/components/ui/alert-icon";
import { AlertItem } from "@/components/ui/alert-item";
import { AlertTitle } from "@/components/ui/alert-title";
import {
    ALERT_TONE,
    ALERT_URGENT_TONES,
    alertBody,
    alertClip,
    alertFold,
    alertFoldState,
    alertTray,
} from "@/components/ui/alert-variants";
import { cn } from "@/lib/utils/cn";

type AlertTone = keyof typeof ALERT_TONE;

export interface AlertProps extends ComponentProps<"div"> {
    tone?: AlertTone;
    variant?: "default" | "plain" | "banner";
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}

const isUrgent = (tone: AlertTone) =>
    (ALERT_URGENT_TONES as readonly AlertTone[]).includes(tone);

const isActions = (child: ReactNode) =>
    isValidElement(child) && child.type === AlertActions;

function AlertRoot({
    tone = "neutral",
    variant = "default",
    open,
    defaultOpen = true,
    onOpenChange,
    role,
    className,
    children,
    ...props
}: AlertProps) {
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const shown = open ?? internalOpen;
    const setOpen = useCallback(
        (next: boolean) => {
            if (open === undefined) setInternalOpen(next);
            onOpenChange?.(next);
        },
        [open, onOpenChange],
    );
    const context = useMemo(
        () => ({ tone, variant, setOpen }),
        [tone, variant, setOpen],
    );

    const inTray = variant === "default";
    const all = Children.toArray(children);
    const actions = inTray ? all.filter(isActions) : [];
    const rest = inTray ? all.filter((child) => !isActions(child)) : all;

    const body = (
        <div
            data-slot="alert-body"
            className={cn(
                alertBody({ variant }),
                !inTray && ALERT_TONE[tone].surface,
            )}
        >
            {rest}
        </div>
    );

    return (
        <AlertContext.Provider value={context}>
            <div
                data-slot="alert"
                data-tone={tone}
                data-variant={variant}
                data-open={shown ? "" : undefined}
                role={role ?? (isUrgent(tone) ? "alert" : "status")}
                className={cn(
                    "group/alert",
                    alertFold,
                    shown ? alertFoldState.open : alertFoldState.closed,
                    className,
                )}
                {...props}
            >
                <div className={alertClip} inert={!shown}>
                    {inTray ? (
                        <div
                            data-slot="alert-tray"
                            className={cn(alertTray, ALERT_TONE[tone].surface)}
                        >
                            {body}
                            {actions}
                        </div>
                    ) : (
                        body
                    )}
                </div>
            </div>
        </AlertContext.Provider>
    );
}

export const Alert = Object.assign(AlertRoot, {
    Icon: AlertIcon,
    Title: AlertTitle,
    Description: AlertDescription,
    Actions: AlertActions,
    Close: AlertClose,
    Details: AlertDetails,
    Item: AlertItem,
});

export {
    AlertActions,
    AlertClose,
    AlertDescription,
    AlertDetails,
    AlertIcon,
    AlertItem,
    AlertTitle,
};
