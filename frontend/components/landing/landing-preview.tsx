import { LandingRail } from "@/components/landing/landing-rail";
import Link from "next/link";
import { PreviewLens } from "@/components/illustration/preview-lens";
import { LandingIntro } from "@/components/landing/landing-intro";
import { PREVIEW_ROUTE } from "@/lib/constants";
import { LANDING_PREVIEW } from "@/lib/landing/close-copy";
import { LANDING_CTA, LANDING_ILL_STAGE, LANDING_WRAP } from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

export function LandingPreview() {
    return (
        <section
            aria-labelledby="landing-preview-title"
            className="landing-section-timeline relative py-(--margins-section-pad)"
        >
            <LandingRail />
            <div className={cn(LANDING_WRAP)}>
                <div className="reveal rounded-card border-border bg-card shadow-depth-1 grid items-center gap-(--margins-section-sm) overflow-hidden border p-(--paddings-lg) md:grid-cols-2 md:p-(--paddings-xl)">
                    <div className="flex flex-col items-start gap-(--gaps-xl)">
                        <LandingIntro
                            id="landing-preview-title"
                            eyebrow={LANDING_PREVIEW.eyebrow}
                            lead={LANDING_PREVIEW.titleLead}
                            rest={LANDING_PREVIEW.titleRest}
                        >
                            {LANDING_PREVIEW.body}
                        </LandingIntro>
                        <Link href={PREVIEW_ROUTE} className={LANDING_CTA}>
                            {LANDING_PREVIEW.cta}
                        </Link>
                    </div>
                    <div className={cn(LANDING_ILL_STAGE, "p-(--paddings-md)")}>
                        <PreviewLens />
                    </div>
                </div>
            </div>
        </section>
    );
}
