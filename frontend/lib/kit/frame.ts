import { KIT_FRAME_BLOCKED_HOSTS, KIT_PREVIEW_ANCHOR, KIT_PREVIEW_ANCHOR_HOSTS } from "@/lib/kit/constants";

type OriginalFrame = { kind: "none" } | { kind: "blocked"; href: string } | { kind: "frame"; src: string };

const includesHost = (hosts: readonly string[], host: string) => hosts.includes(host);

export function originalFrame(href: string): OriginalFrame {
    if (!href) return { kind: "none" };
    const url = new URL(href);
    if (includesHost(KIT_FRAME_BLOCKED_HOSTS, url.host)) return { kind: "blocked", href };
    const anchored = includesHost(KIT_PREVIEW_ANCHOR_HOSTS, url.host) && !url.hash;
    return { kind: "frame", src: anchored ? `${href}${KIT_PREVIEW_ANCHOR}` : href };
}
