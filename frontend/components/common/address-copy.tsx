"use client";

import { useEffect, useState } from "react";
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { announce } from "@/lib/announce";
import {
    ADDRESS_COPIED,
    COPY_ADDRESS_LABEL,
    COPY_FAILED,
    COPY_FEEDBACK_MS,
    ICON_STROKE_WIDTH,
} from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

type AddressCopyProps = {
    value: string;
};

export function AddressCopy({ value }: AddressCopyProps) {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
        return () => clearTimeout(timer);
    }, [copied]);

    const copy = () => {
        Promise.resolve()
            .then(() => navigator.clipboard.writeText(value))
            .then(
                () => {
                    setCopied(true);
                    announce(ADDRESS_COPIED);
                },
                () => announce(COPY_FAILED, "assertive"),
            );
    };

    return (
        <Button
            emphasis="quiet"
            tone="neutral"
            size="sm"
            aria-label={COPY_ADDRESS_LABEL}
            title={copied ? ADDRESS_COPIED : COPY_ADDRESS_LABEL}
            data-copied={copied || undefined}
            onClick={copy}
            className="w-control-sm pointer-coarse:min-w-touch-min px-0"
        >
            <HugeiconsIcon
                aria-hidden
                icon={copied ? Tick02Icon : Copy01Icon}
                strokeWidth={ICON_STROKE_WIDTH}
                className={cn("size-icon-sm", copied && "text-success")}
            />
        </Button>
    );
}
