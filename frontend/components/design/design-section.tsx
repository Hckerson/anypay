import type { ReactNode } from "react";
import { DESIGN_NOTE, DESIGN_SECTION, DESIGN_SECTION_HEAD } from "@/lib/ui/design-page";

type DesignSectionProps = { id: string; title: string; note: string; children: ReactNode };

export function DesignSection({ id, title, note, children }: DesignSectionProps) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className={DESIGN_SECTION}>
            <header className={DESIGN_SECTION_HEAD}>
                <h2 id={`${id}-title`} className="font-heading text-h3 text-text">
                    {title}
                </h2>
                <p className={DESIGN_NOTE}>{note}</p>
            </header>
            {children}
        </section>
    );
}

