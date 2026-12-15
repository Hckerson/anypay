import { LandingRail } from "@/components/landing/landing-rail";
import { LandingField } from "@/components/landing/landing-field";
import { LandingSeamRule } from "@/components/landing/landing-seam-rule";
import { LANDING_FACTS } from "@/lib/landing/copy";
import { LANDING_WRAP } from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

export function LandingFacts() {
    return (
        <section
            aria-labelledby="landing-facts-title"
            className="on-stage landing-section-timeline relative isolate overflow-clip"
        >
            <LandingRail />
            <LandingField
                variant="wave"
                className="-z-10 [mask-image:linear-gradient(180deg,transparent_10%,black_60%)]"
            />
            <div className={cn(LANDING_WRAP, "py-(--margins-section-pad)")}>
                <h2 id="landing-facts-title" className="sr-only">
                    {LANDING_FACTS.title}
                </h2>
                <dl className="reveal border-border grid grid-cols-2 border-y lg:grid-cols-4">
                    {LANDING_FACTS.facts.map((fact, index) => (
                        <div
                            key={fact.label}
                            className="border-border bg-stage/80 flex flex-col gap-(--gaps-sm) p-(--paddings-lg) odd:border-e lg:not-last:border-e [&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0"
                        >
                            <dt className="text-text-secondary max-w-[18ch] text-sm">
                                {fact.label}
                            </dt>
                            <dd className="stat text-stage-ink md:text-display order-first flex flex-col gap-(--gaps-md)">
                                <span>{fact.value}</span>
                                <LandingSeamRule step={index} />
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
