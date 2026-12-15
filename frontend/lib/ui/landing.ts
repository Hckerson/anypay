import {
    buttonVariants,
    morphClasses,
    tautSize,
} from "@/lib/ui/button-variants";
import { cn } from "@/lib/utils/cn";

export const LANDING_WRAP =
    "mx-auto w-full max-w-page px-(--paddings-md) md:px-(--paddings-lg)";

export const LANDING_SECTION =
    "landing-section-timeline relative py-(--margins-section-pad)";

export const LANDING_EYEBROW = "text-label font-medium text-primary-dark";

export const LANDING_EYEBROW_STAGE = "text-label font-medium text-stage-line";

export const LANDING_H2 = "lead-pair max-w-[24ch] text-h1 text-balance";

export const LANDING_INTRO_LEAD =
    "max-w-[52ch] text-lg text-pretty text-text-secondary";

export const LANDING_BODY =
    "max-w-[52ch] text-lg text-pretty text-text-secondary";

export const LANDING_EXAMPLE_CHIP =
    "inline-flex h-5 items-center rounded-full border border-border px-2 text-micro font-medium tracking-wide text-text-muted uppercase";

export const LANDING_ILL_STAGE =
    "ill-grid overflow-hidden rounded-card bg-background-muted text-text-muted";

const base = (variant: "default" | "outline" | "ghost", size: "sm" | "lg") =>
    cn(
        buttonVariants({ variant }),
        tautSize({ size }),
        morphClasses({ press: false, radius: "full" }),
        "pointer-coarse:min-h-touch-min",
    );

export const LANDING_CTA = base("default", "lg");

export const LANDING_CTA_STAGE = cn(
    base("default", "lg"),
    "bg-stage-action text-stage-ink hover:bg-stage-action/90 focus-visible:ring-offset-stage",
);

export const LANDING_CTA_STAGE_GHOST = cn(
    base("outline", "lg"),
    "border-stage-line/70 text-stage-ink hover:bg-stage-raised focus-visible:ring-offset-stage",
);

export const LANDING_CTA_SM = base("default", "sm");

export const LANDING_NAV_LINK = cn(
    base("ghost", "sm"),
    "text-text-secondary hover:text-text",
);
