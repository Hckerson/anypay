import type { ReactNode } from "react";

export function KitSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section aria-label={title} className="flex flex-col gap-(--gaps-xl)">
            <h2 className="text-h2 text-text">{title}</h2>
            {children}
        </section>
    );
}
