import { LandingRail } from "@/components/landing/landing-rail";
import { ShareFan } from "@/components/illustration/share-fan";
import { LandingIntro } from "@/components/landing/landing-intro";
import { InvoiceCreate } from "@/components/sections/invoice-create";
import type { HealthResponseDto } from "@/lib/contract/schemas";
import { LANDING_CREATE } from "@/lib/landing/close-copy";
import { LANDING_IDS } from "@/lib/landing/copy";
import {
    LANDING_ILL_STAGE,
    LANDING_SECTION,
    LANDING_WRAP,
} from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

export function LandingCreate({
    health,
}: {
    health: HealthResponseDto | null;
}) {
    return (
        <section
            id={LANDING_IDS.create}
            aria-labelledby="landing-create-title"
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
                    id="landing-create-title"
                    eyebrow={LANDING_CREATE.eyebrow}
                    lead={LANDING_CREATE.titleLead}
                    rest={LANDING_CREATE.titleRest}
                />
                <div className="grid items-start gap-(--margins-section-sm) lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-(--margins-section-md)">
                    <InvoiceCreate health={health} />
                    <aside
                        aria-labelledby="landing-share-title"
                        className="flex flex-col gap-(--gaps-lg) lg:sticky lg:top-24"
                    >
                        <div
                            className={cn(
                                LANDING_ILL_STAGE,
                                "p-(--paddings-md)",
                            )}
                        >
                            <ShareFan />
                        </div>
                        <h3
                            id="landing-share-title"
                            className="text-h4 text-text"
                        >
                            {LANDING_CREATE.shareTitle}
                        </h3>
                        <ul className="text-text-secondary flex flex-col gap-(--gaps-sm) text-base">
                            {LANDING_CREATE.shareLines.map((line) => (
                                <li key={line} className="flex gap-2">
                                    <span
                                        aria-hidden
                                        className="bg-primary mt-2.5 h-px w-3 shrink-0"
                                    />
                                    {line}
                                </li>
                            ))}
                        </ul>
                    </aside>
                </div>
            </div>
        </section>
    );
}
