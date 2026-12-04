"use client";

import { useEffect, useRef, useState } from "react";

function useOverflows() {
    const ref = useRef<HTMLDivElement>(null);
    const [overflows, setOverflows] = useState(false);

    useEffect(() => {
        const container = ref.current;
        if (!container) return;
        const observer = new ResizeObserver(() => {
            container.style.setProperty(
                "--data-table-visible-width",
                `${container.clientWidth}px`,
            );
            setOverflows(container.scrollWidth > container.clientWidth);
        });
        observer.observe(container);
        if (container.firstElementChild)
            observer.observe(container.firstElementChild);
        return () => observer.disconnect();
    }, []);

    return [ref, overflows] as const;
}

export { useOverflows };
