import { LandingRail } from "@/components/landing/landing-rail";
import { LandingField } from "@/components/landing/landing-field";
import { LANDING_FACTS } from "@/lib/landing/copy";
import { LANDING_WRAP } from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

export function LandingFacts() {
    return (
        <section
            aria-labelledby="landing-facts-title"
            className="on-stage landing-section-timeline relative isolate overflow-hidden"
        >
            <LandingRail />
            <LandingField
                variant="wave"
                className="-z-10 [mask-image:linear-gradient(180deg,transparent_10%,black_60%)]"
            />
            <div
                className={cn(
                    LANDING_WRAP,
                    "pt-(--margins-section-md) pb-(--margins-section-xl) lg:pt-(--margins-section-lg) lg:pb-(--margins-section-2xl)",
                )}
            >
                <h2 id="landing-facts-title" className="sr-only">
                    {LANDING_FACTS.title}
                </h2>
                <dl className="reveal border-border grid grid-cols-2 border-y lg:grid-cols-4">
                    {LANDING_FACTS.facts.map((fact) => (
                        <div
                            key={fact.label}
                            className="border-border flex flex-col gap-(--gaps-sm) p-(--paddings-lg) odd:border-e lg:not-last:border-e [&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0"
                        >
                            <dt className="text-text-secondary max-w-[18ch] text-sm">
                                {fact.label}
                            </dt>
                            <dd className="stat text-stage-ink md:text-display order-first">
                                {fact.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
