import type { ReactNode } from "react";
import { LANDING_ILL_STAGE } from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

type LandingFeatureCardProps = {
    id: string;
    lead: string;
    rest: string;
    line: string;
    children: ReactNode;
};

export function LandingFeatureCard({
    id,
    lead,
    rest,
    line,
    children,
}: LandingFeatureCardProps) {
    return (
        <article
            aria-labelledby={id}
            className="reveal rounded-card border-border bg-card shadow-depth-1 flex flex-col overflow-hidden border"
        >
            <div
                className={cn(
                    LANDING_ILL_STAGE,
                    "rounded-none p-(--paddings-lg) md:p-(--paddings-xl)",
                )}
            >
                {children}
            </div>
            <div className="border-border flex flex-col gap-(--gaps-md) border-t p-(--paddings-lg) md:p-(--paddings-xl)">
                <h3 id={id} className="lead-pair text-h2 text-balance">
                    <span>{lead}</span> <span>{rest}</span>
                </h3>
                <p className="text-text-secondary max-w-[48ch] text-base text-pretty">
                    {line}
                </p>
            </div>
        </article>
    );
}
