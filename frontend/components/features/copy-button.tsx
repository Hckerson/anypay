"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { announce } from "@/lib/announce";
import { COPY_FAILED, COPY_FEEDBACK_MS } from "@/lib/constants";

type CopyButtonProps = { value: string; label: string; copiedLabel: string };

export function CopyButton({ value, label, copiedLabel }: CopyButtonProps) {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
        return () => clearTimeout(timer);
    }, [copied]);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            announce(copiedLabel);
        } catch {
            announce(COPY_FAILED, "assertive");
        }
    };
    return (
        <Button variant="outline" size="sm" onClick={copy}>
            <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} strokeWidth={1.8} />
            {copied ? copiedLabel : label}
        </Button>
    );
}
