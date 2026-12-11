"use client";

import { Toast } from "@base-ui/react/toast";
import {
    Alert02Icon,
    AlertCircleIcon,
    CheckmarkCircle02Icon,
    InformationCircleIcon,
    Loading03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type * as React from "react";

import { buttonVariants } from "@/components/ui/button";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

const TOAST_ICONS = {
    error: AlertCircleIcon,
    info: InformationCircleIcon,
    loading: Loading03Icon,
    success: CheckmarkCircle02Icon,
    warning: Alert02Icon,
} as const;

const TOAST_ICON_TONE = [
    "size-icon-sm",
    "in-data-[type=error]:text-error in-data-[type=info]:text-info in-data-[type=success]:text-success in-data-[type=warning]:text-warning",
    "in-data-[type=loading]:animate-spin in-data-[type=loading]:opacity-80",
];

const ERROR_REPLAY = ["animate-toast-error-even", "animate-toast-error-odd"];

const SUCCESS_REPLAY = [
    "animate-toast-success-even",
    "animate-toast-success-odd",
];

type ToastData = {
    rootProps?: Omit<
        React.ComponentProps<typeof Toast.Root>,
        "children" | "className" | "swipeDirection" | "toast"
    >;
    tooltipStyle?: boolean;
};

export function toastData(toast: Toast.Root.ToastObject): ToastData {
    return (toast.data as ToastData | undefined) ?? {};
}

export function toastReplayClass(toast: {
    type?: string;
    updateKey?: number;
}): string | undefined {
    const key = toast.updateKey ?? 0;

    if (key <= 0) return undefined;

    const replay = toast.type === "error" ? ERROR_REPLAY : SUCCESS_REPLAY;

    return cn(replay[key % 2], "motion-reduce:animate-none");
}

export function ToastBody({
    toast,
    className,
}: {
    toast: Toast.Root.ToastObject;
    className?: string;
}): React.ReactElement {
    const icon = toast.type
        ? TOAST_ICONS[toast.type as keyof typeof TOAST_ICONS]
        : undefined;

    return (
        <Toast.Content
            className={cn(
                "pointer-events-auto flex items-center justify-between gap-1.5 overflow-hidden px-3.5 py-3 text-sm",
                className,
            )}
        >
            <div className="flex gap-sm">
                {icon && (
                    <div
                        className="flex h-lh shrink-0 items-center"
                        data-slot="toast-icon"
                    >
                        <HugeiconsIcon
                            icon={icon}
                            strokeWidth={ICON_STROKE_WIDTH}
                            className={cn(TOAST_ICON_TONE)}
                            aria-hidden
                        />
                    </div>
                )}
                <div className="flex flex-col gap-0.5">
                    <Toast.Title
                        className="font-medium"
                        data-slot="toast-title"
                    />
                    <Toast.Description
                        className="text-muted-foreground"
                        data-slot="toast-description"
                    />
                </div>
            </div>
            {toast.actionProps && (
                <Toast.Action
                    className={cn(
                        buttonVariants({
                            emphasis: "strong",
                            tone: "accent",
                            size: "sm",
                        }),
                        "shrink-0 pointer-coarse:min-h-touch-min",
                    )}
                    data-slot="toast-action"
                >
                    {toast.actionProps.children}
                </Toast.Action>
            )}
        </Toast.Content>
    );
}
