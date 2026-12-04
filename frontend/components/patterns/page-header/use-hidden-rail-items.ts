"use client";

import { getHiddenRailItems } from "@/components/patterns/page-header/rail";
import { useEffect, useRef, useState } from "react";

export function useHiddenRailItems<T extends HTMLElement>(
    activeId: string | undefined,
    items: unknown,
) {
    const rail = useRef<T>(null);
    const [hidden, setHidden] = useState<string[]>([]);
    const anyHidden = hidden.length > 0;
    useEffect(() => {
        const element = rail.current;
        if (!element) return;
        const observer = new ResizeObserver(() => {
            const next = getHiddenRailItems(element, activeId);
            setHidden((current) =>
                current.join("\n") === next.join("\n") ? current : next,
            );
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [activeId, items, anyHidden]);
    return [rail, hidden] as const;
}
