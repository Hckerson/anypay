import { LandingRail } from "@/components/landing/landing-rail";
import { TokenSafetyMark } from "@/components/features/token-safety-mark";
import { Attribution } from "@/components/features/attribution";
import { LandingIntro } from "@/components/landing/landing-intro";
import { LandingTokenList } from "@/components/landing/landing-token-list";
import { LANDING_IDS, LANDING_SAFETY } from "@/lib/landing/copy";
import { LANDING_SECTION, LANDING_WRAP } from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

export function LandingSafety() {
    return (
        <section
            id={LANDING_IDS.safety}
            aria-labelledby="landing-safety-title"
            className={LANDING_SECTION}
        >
            <LandingRail />
            <div
                className={cn(
                    LANDING_WRAP,
                    "grid gap-(--margins-section-sm) lg:grid-cols-2 lg:gap-(--margins-section-md)",
                )}
            >
                <div className="flex flex-col gap-(--margins-section-sm)">
                    <LandingIntro
                        id="landing-safety-title"
                        eyebrow={LANDING_SAFETY.eyebrow}
                        lead={LANDING_SAFETY.titleLead}
                        rest={LANDING_SAFETY.titleRest}
                        split
                    />
                    <dl className="reveal flex flex-col">
                        {LANDING_SAFETY.rules.map((rule) => (
                            <div
                                key={rule.level}
                                className="border-border grid gap-1 border-t py-(--paddings-md) sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-(--gaps-lg)"
                            >
                                <dt className="text-base font-medium">
                                    <TokenSafetyMark level={rule.level} />
                                </dt>
                                <dd className="lead-pair text-base text-pretty">
                                    <span>{rule.title}</span>{" "}
                                    <span>{rule.line}</span>
                                </dd>
                            </div>
                        ))}
                    </dl>
                    <p className="text-text-muted flex flex-wrap items-center gap-2 text-xs">
                        {LANDING_SAFETY.credit}
                        <Attribution source="geckoterminal" />
                    </p>
                </div>
                <div className="reveal flex flex-col justify-center gap-(--gaps-lg) lg:pt-(--margins-section-lg)">
                    <LandingTokenList />
                </div>
            </div>
        </section>
    );
}
