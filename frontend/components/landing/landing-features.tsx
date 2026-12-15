import { LandingRail } from "@/components/landing/landing-rail";
import { DustPays } from "@/components/illustration/dust-pays";
import { NoSol } from "@/components/illustration/no-sol";
import { LandingFeatureCard } from "@/components/landing/landing-feature-card";
import { LandingIntro } from "@/components/landing/landing-intro";
import { LANDING_FEATURES } from "@/lib/landing/copy";
import { LANDING_SECTION, LANDING_WRAP } from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

const ART = { dust: <DustPays />, nosol: <NoSol /> } as const;

export function LandingFeatures() {
    return (
        <section
            aria-labelledby="landing-features-title"
            className={LANDING_SECTION}
        >
            <LandingRail />
            <div
                className={cn(
                    LANDING_WRAP,
                    "flex flex-col gap-(--margins-section-sm)",
                )}
            >
                <LandingIntro
                    id="landing-features-title"
                    eyebrow={LANDING_FEATURES.eyebrow}
                    lead={LANDING_FEATURES.titleLead}
                    rest={LANDING_FEATURES.titleRest}
                />
                <div className="grid gap-(--gaps-xl) lg:grid-cols-2">
                    {LANDING_FEATURES.cards.map((card) => (
                        <LandingFeatureCard
                            key={card.key}
                            id={`landing-feature-${card.key}`}
                            lead={card.titleLead}
                            rest={card.titleRest}
                            line={card.line}
                        >
                            {ART[card.key]}
                        </LandingFeatureCard>
                    ))}
                </div>
            </div>
        </section>
    );
}
