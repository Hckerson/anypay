"use client";

import type { AnimationEvent, ReactNode } from "react";

type MomentSignalProps = {
    name: string;
    className?: string;
    children: ReactNode;
};

export function MomentSignal({ name, className, children }: MomentSignalProps) {
    const onEnd = (event: AnimationEvent<HTMLDivElement>) => {
        if ((event.target as Element).closest("[data-moment-end]"))
            dispatchEvent(new CustomEvent("wow:moment", { detail: { name } }));
    };
    return (
        <div className={className} onAnimationEnd={onEnd}>
            {children}
        </div>
    );
}
