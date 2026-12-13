"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { COPY_FEEDBACK_MS } from "@/lib/constants";

const fallbackCopy = (text: string) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
        return document.execCommand("copy");
    } catch {
        return false;
    } finally {
        document.body.removeChild(area);
    }
};

export function useCopiedId() {
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(
        () => () => {
            if (timer.current) clearTimeout(timer.current);
        },
        [],
    );

    const copy = useCallback(async (id: string, text: string) => {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            if (!fallbackCopy(text)) return false;
        }
        setCopiedId(id);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopiedId(null), COPY_FEEDBACK_MS);
        return true;
    }, []);

    return { copiedId, copy };
}
