import { LandingRail } from "@/components/landing/landing-rail";
import Link from "next/link";
import { LandingField } from "@/components/landing/landing-field";
import { PREVIEW_ROUTE } from "@/lib/constants";
import { LANDING_CLOSE } from "@/lib/landing/close-copy";
import { LANDING_IDS } from "@/lib/landing/copy";
import {
    LANDING_CTA_STAGE,
    LANDING_CTA_STAGE_GHOST,
    LANDING_WRAP,
} from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

export function LandingClose() {
    return (
        <section
            aria-labelledby="landing-close-title"
            data-landing-close=""
            className="on-stage landing-section-timeline relative isolate overflow-hidden"
        >
            <LandingRail closing />
            <LandingField variant="converge" className="-z-10" />
            <div
                className={cn(
                    LANDING_WRAP,
                    "flex min-h-[34rem] flex-col items-center gap-(--gaps-xl) pt-(--margins-section-xl) pb-(--margins-section-2xl) text-center",
                )}
            >
                <h2
                    id="landing-close-title"
                    className="lead-pair text-display max-w-[18ch] text-balance"
                >
                    <span>{LANDING_CLOSE.titleLead}</span>{" "}
                    <span>{LANDING_CLOSE.titleRest}</span>
                </h2>
                <div className="flex flex-wrap justify-center gap-(--gaps-sm)">
                    <a
                        href={`#${LANDING_IDS.create}`}
                        className={LANDING_CTA_STAGE}
                    >
                        {LANDING_CLOSE.create}
                    </a>
                    <Link
                        href={PREVIEW_ROUTE}
                        className={LANDING_CTA_STAGE_GHOST}
                    >
                        {LANDING_CLOSE.preview}
                    </Link>
                </div>
            </div>
            <div
                aria-hidden
                className="bg-stage-glow absolute inset-x-0 top-[80%] mx-auto h-0.5 w-1/2 max-w-xl rounded-full shadow-[0_0_12px_var(--colors-stage-glow)]"
            />
        </section>
    );
}
