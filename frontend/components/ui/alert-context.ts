"use client";

import { createContext, useContext } from "react";
import type { ALERT_TONE } from "@/components/ui/alert-variants";

type AlertContextValue = {
    tone: keyof typeof ALERT_TONE;
    variant: "default" | "plain" | "banner";
    setOpen: (open: boolean) => void;
};

export const AlertContext = createContext<AlertContextValue | null>(null);

export function useAlert(part: string): AlertContextValue {
    const alert = useContext(AlertContext);

    if (!alert) throw new Error(`${part} must be used inside an <Alert>.`);

    return alert;
}
