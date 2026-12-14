import { LandingRail } from "@/components/landing/landing-rail";
import { SpotBill } from "@/components/illustration/spot-bill";
import { SpotSettle } from "@/components/illustration/spot-settle";
import { SpotTokens } from "@/components/illustration/spot-tokens";
import { LandingIntro } from "@/components/landing/landing-intro";
import { LandingSeamRule } from "@/components/landing/landing-seam-rule";
import { LANDING_HOW, LANDING_IDS } from "@/lib/landing/copy";
import { LANDING_SECTION, LANDING_WRAP } from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

const SPOTS = [SpotBill, SpotTokens, SpotSettle] as const;

export function LandingHow() {
    return (
        <section
            id={LANDING_IDS.how}
            aria-labelledby="landing-how-title"
            className={cn(LANDING_SECTION, "scroll-mt-16")}
        >
            <LandingRail />
            <div
                className={cn(
                    LANDING_WRAP,
                    "flex flex-col gap-(--margins-section-sm)",
                )}
            >
                <LandingIntro
                    id="landing-how-title"
                    eyebrow={LANDING_HOW.eyebrow}
                    lead={LANDING_HOW.titleLead}
                    rest={LANDING_HOW.titleRest}
                />
                <div className="relative">
                    <LandingSeamRule className="absolute inset-x-0 top-56 z-10 hidden md:block" />
                    <ol className="reveal border-border grid border-y md:grid-cols-3">
                        {LANDING_HOW.steps.map((step, index) => {
                            const Spot = SPOTS[index];
                            return (
                                <li
                                    key={step.title}
                                    className="border-border flex flex-col gap-(--gaps-md) py-(--paddings-lg) not-first:border-t md:px-(--paddings-lg) md:not-first:border-s md:not-first:border-t-0 md:first:ps-0 md:last:pe-0"
                                >
                                    <Spot className="h-40 w-auto self-start md:h-44" />
                                    <span
                                        aria-hidden
                                        className="hidden h-6 md:block"
                                    />
                                    <p className="addr text-label text-text-muted">
                                        {String(index + 1).padStart(2, "0")}
                                    </p>
                                    <h3 className="text-h3 text-text text-balance">
                                        {step.title}
                                    </h3>
                                    <p className="text-text-secondary max-w-[36ch] text-base text-pretty">
                                        {step.line}
                                    </p>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </div>
        </section>
    );
}
