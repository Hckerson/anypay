import { LandingRail } from "@/components/landing/landing-rail";
import { VerifiedSeal } from "@/components/illustration/verified-seal";
import { LandingIntro } from "@/components/landing/landing-intro";
import { LandingReceipt } from "@/components/landing/landing-receipt";
import { LANDING_IDS, LANDING_VERIFIED } from "@/lib/landing/copy";
import { LANDING_SECTION, LANDING_WRAP } from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

export function LandingVerified() {
    return (
        <section
            id={LANDING_IDS.verified}
            aria-labelledby="landing-verified-title"
            className={cn(
                LANDING_SECTION,
                "border-border bg-background-alt border-y",
            )}
        >
            <LandingRail />
            <div
                className={cn(
                    LANDING_WRAP,
                    "grid items-center gap-(--margins-section-sm) lg:grid-cols-2 lg:gap-(--margins-section-md)",
                )}
            >
                <div className="flex flex-col gap-(--margins-section-sm)">
                    <LandingIntro
                        id="landing-verified-title"
                        eyebrow={LANDING_VERIFIED.eyebrow}
                        lead={LANDING_VERIFIED.titleLead}
                        rest={LANDING_VERIFIED.titleRest}
                    />
                    <dl className="reveal grid gap-(--gaps-xl) sm:grid-cols-2">
                        {LANDING_VERIFIED.lines.map((item) => (
                            <div
                                key={item.title}
                                className="border-border flex flex-col gap-1.5 border-t pt-(--paddings-md)"
                            >
                                <dt className="text-h4 text-text">
                                    {item.title}
                                </dt>
                                <dd className="text-text-secondary text-base text-pretty">
                                    {item.line}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
                <div className="reveal relative flex flex-col items-center gap-(--gaps-lg)">
                    <VerifiedSeal className="max-w-md" />
                    <LandingReceipt />
                </div>
            </div>
        </section>
    );
}
