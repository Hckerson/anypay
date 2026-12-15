import { PREVIEW_ROUTE, REDUCED_MOTION_QUERY } from "@/lib/constants";
import { ADDRESS_PARAM, PREVIEW_ANCHOR, PREVIEW_PLAN_AMOUNT_ID } from "@/lib/preview/constants";

export const previewShareUrl = (origin: string, address: string) =>
    `${origin}${PREVIEW_ROUTE}?${new URLSearchParams({ [ADDRESS_PARAM]: address }).toString()}`;

export const focusPlanTrial = () => {
    const reduce = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    document.getElementById(PREVIEW_ANCHOR.plan)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    document.getElementById(PREVIEW_PLAN_AMOUNT_ID)?.focus({ preventScroll: true });
};
