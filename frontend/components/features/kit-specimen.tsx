import type { ReactNode } from "react";
import { KitOriginal } from "@/components/features/kit-original";
import { NEW_TAB_HINT } from "@/lib/constants";
import { KIT_STATES } from "@/lib/kit/constants";
import { cn } from "@/lib/utils/cn";

type KitSpecimenProps = {
    name: string;
    source: { label: string; href: string };
    className?: string;
    wide?: boolean;
    children: ReactNode;
};

export function KitSpecimen({ name, source, className, wide = false, children }: KitSpecimenProps) {
    return (
        <article className="flex flex-col gap-(--gaps-md) border-t border-border pt-(--paddings-lg)">
            <header className="flex flex-wrap items-baseline justify-between gap-(--gaps-sm)">
                <h3 className="text-h4 text-text">{name}</h3>
                {source.href ? (
                    <a
                        href={source.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-target-min items-center rounded-sm text-caption text-text-secondary underline-offset-4 hover:text-text hover:underline"
                    >
                        {source.label}
                        <span className="sr-only"> {NEW_TAB_HINT}</span>
                    </a>
                ) : (
                    <span className="text-caption text-text-secondary">{source.label}</span>
                )}
            </header>
            <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-(--gaps-lg)", !wide && "lg:grid-cols-2")}>
                <div className="flex min-w-0 flex-col gap-(--gaps-sm)">
                    <span className="text-micro tracking-widest text-text-secondary uppercase">{KIT_STATES.ours}</span>
                    <div className={cn("flex flex-wrap items-center gap-(--gaps-md)", className)}>{children}</div>
                </div>
                <div className="flex min-w-0 flex-col gap-(--gaps-sm)">
                    <span className="text-micro tracking-widest text-text-secondary uppercase">{KIT_STATES.original}</span>
                    <KitOriginal name={name} href={source.href} />
                </div>
            </div>
        </article>
    );
}
