import { LandingRail } from "@/components/landing/landing-rail";
import Link from "next/link";
import { HeroStage } from "@/components/illustration/hero-stage";
import { MomentSignal } from "@/components/illustration/moment-signal";
import { PREVIEW_ROUTE } from "@/lib/constants";
import { LANDING_HERO, LANDING_IDS } from "@/lib/landing/copy";
import {
    LANDING_CTA_STAGE,
    LANDING_CTA_STAGE_GHOST,
    LANDING_WRAP,
} from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

export function LandingHero() {
    return (
        <section
            aria-labelledby="landing-hero-title"
            className="on-stage landing-section-timeline relative isolate overflow-hidden pt-16"
        >
            <LandingRail />
            <div
                aria-hidden
                className="hero-light pointer-events-none absolute inset-0 -z-10"
            />
            <div aria-hidden className="hero-edge" />
            <div
                className={cn(
                    LANDING_WRAP,
                    "grid items-center gap-(--margins-section-sm) py-(--margins-section-md) lg:grid-cols-2 lg:py-(--margins-section-lg)",
                )}
            >
                <div className="flex flex-col gap-(--gaps-xl)">
                    <h1
                        id="landing-hero-title"
                        className="lead-pair text-display xl:text-display-hero max-w-[14ch] text-balance xl:max-w-none xl:whitespace-nowrap"
                    >
                        <span className="xl:block">
                            {LANDING_HERO.titleLead}
                        </span>{" "}
                        <span className="xl:block">
                            {LANDING_HERO.titleRest}
                        </span>
                    </h1>
                    <p className="text-text-secondary max-w-[44ch] text-lg text-pretty">
                        {LANDING_HERO.lead}
                    </p>
                    <div className="flex flex-wrap gap-(--gaps-sm)">
                        <a
                            href={`#${LANDING_IDS.create}`}
                            className={LANDING_CTA_STAGE}
                        >
                            {LANDING_HERO.create}
                        </a>
                        <Link
                            href={PREVIEW_ROUTE}
                            className={LANDING_CTA_STAGE_GHOST}
                        >
                            {LANDING_HERO.preview}
                        </Link>
                    </div>
                    <ul className="text-text-secondary flex flex-wrap gap-x-(--gaps-lg) gap-y-(--gaps-xs) text-sm">
                        {LANDING_HERO.facts.map((fact) => (
                            <li key={fact} className="flex items-center gap-2">
                                <span
                                    aria-hidden
                                    className="bg-stage-glow size-1.5 rounded-full"
                                />
                                {fact}
                            </li>
                        ))}
                    </ul>
                </div>
                <MomentSignal
                    name="first-impression"
                    className="ill-grid relative -mx-(--paddings-md) md:mx-0 lg:-me-[calc((100vw-min(100vw,var(--measures-page)))/2+var(--paddings-lg)+8vw)] lg:w-[min(58vw,60rem)] lg:max-w-none lg:justify-self-end"
                >
                    <HeroStage />
                </MomentSignal>
            </div>
        </section>
    );
}
