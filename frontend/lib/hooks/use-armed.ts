import { useEffect, useState } from "react";

export const useArmed = (open: boolean, delayMs: number, reduce: boolean): boolean => {
    const [armedFor, setArmedFor] = useState<boolean>(false);
    useEffect(() => {
        if (!open) return;
        const timer = window.setTimeout(() => setArmedFor(true), reduce ? 0 : delayMs);
        return () => {
            window.clearTimeout(timer);
            setArmedFor(false);
        };
    }, [open, delayMs, reduce]);
    return open && armedFor;
};
