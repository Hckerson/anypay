"use client";

import { useEffect, useRef, useState } from "react";

export function LandingRail({ closing = false }: { closing?: boolean }) {
    const ref = useRef<HTMLDivElement>(null);
    const [closed, setClosed] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!closing || !node) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setClosed(true);
                dispatchEvent(
                    new CustomEvent("wow:moment", {
                        detail: { name: "landing-seam-closed" },
                    }),
                );
                observer.disconnect();
            },
            { threshold: 0.4 },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [closing]);

    return (
        <div
            ref={ref}
            aria-hidden
            data-closed={closed ? "" : undefined}
            className="landing-rail"
        >
            <span data-rail-base="" />
            <span data-rail-join="" />
        </div>
    );
}
