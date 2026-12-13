import type { Transition, Variants } from "motion/react";
import { EMAIL_PATTERN, NEWSLETTER } from "@/lib/site/constants";
import { NDEKO_INSTANT, NDEKO_SPRING } from "@/lib/ui/ndeko";

export type NewsletterStatus = "idle" | "submitting" | "subscribed";

const PANEL_VARIANTS: Variants = {
    enter: { opacity: 0, scale: 0.98, filter: "blur(2px)" },
    visible: { opacity: 1, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, scale: 0.98, filter: "blur(2px)" },
};

const SPINNER_VARIANTS: Variants = {
    enter: { opacity: 0, scale: 0.6, filter: "blur(2px)" },
    visible: { opacity: 1, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, scale: 0.6, filter: "blur(2px)" },
};

const FADE_VARIANTS: Variants = {
    enter: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
};

export function emailErrorOf(value: string) {
    const trimmed = value.trim();
    if (trimmed.length === 0) return NEWSLETTER.emptyError;
    if (!EMAIL_PATTERN.test(trimmed)) return NEWSLETTER.shapeError;
    return null;
}

export function submitLabelOf(isSubmitting: boolean) {
    return isSubmitting ? NEWSLETTER.submitting : NEWSLETTER.submit;
}

export function panelVariantsOf(shouldReduceMotion: boolean | null) {
    return shouldReduceMotion ? FADE_VARIANTS : PANEL_VARIANTS;
}

export function spinnerVariantsOf(shouldReduceMotion: boolean | null) {
    return shouldReduceMotion ? FADE_VARIANTS : SPINNER_VARIANTS;
}

export function labelTransitionOf(shouldReduceMotion: boolean | null): Transition {
    return shouldReduceMotion ? NDEKO_INSTANT : NDEKO_SPRING;
}
