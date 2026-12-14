import type { CSSProperties } from "react";

const FNV_OFFSET = 2166136261;

const FNV_PRIME = 16777619;

type Lights = { key: string; shade: string; rim: string };

export type MeshStyle = CSSProperties & { "--mesh-hue": number; "--mesh-key": string; "--mesh-shade": string; "--mesh-rim": string };

const LIGHTS: Lights[] = [
    { key: "23% 23%", shade: "83% 83%", rim: "88% 18%" },
    { key: "40% 13%", shade: "62% 94%", rim: "99% 41%" },
    { key: "60% 13%", shade: "38% 94%", rim: "97% 67%" },
    { key: "77% 23%", shade: "17% 83%", rim: "82% 88%" },
    { key: "87% 40%", shade: "6% 62%", rim: "59% 99%" },
    { key: "87% 60%", shade: "6% 38%", rim: "33% 97%" },
    { key: "77% 77%", shade: "17% 17%", rim: "12% 82%" },
    { key: "60% 87%", shade: "38% 6%", rim: "1% 59%" },
    { key: "40% 87%", shade: "62% 6%", rim: "3% 33%" },
    { key: "23% 77%", shade: "83% 17%", rim: "18% 12%" },
    { key: "13% 60%", shade: "94% 38%", rim: "41% 1%" },
    { key: "13% 40%", shade: "94% 62%", rim: "67% 3%" },
];

const HUES = [15, 45, 70, 160, 190, 220, 250, 280, 310, 340];

const HUE_MIX = 0x22bfb891;

const UINT32_RANGE = 2 ** 32;

const HUE_DRIFT = 7;

const DRIFT_SHIFT = 13;

const LIGHTS_SHIFT = 9;

export const hashOf = (text: string) => {
    let hash = FNV_OFFSET;
    for (const character of text) {
        hash ^= character.codePointAt(0) ?? 0;
        hash = Math.imul(hash, FNV_PRIME);
    }
    return hash >>> 0;
};

export const pickedFrom = <Item>(items: readonly Item[], hash: number, shift = 0) => items[(hash >>> shift) % items.length];

const hueOf = (hash: number) => {
    const position = (Math.imul(hash, HUE_MIX) >>> 0) / UINT32_RANGE;
    const drift = (hash >>> DRIFT_SHIFT) % (HUE_DRIFT * 2 + 1);
    return HUES[Math.floor(position * HUES.length)] + drift - HUE_DRIFT;
};

export const meshOf = (seed: string): MeshStyle => {
    const hash = hashOf(seed);
    const lights = pickedFrom(LIGHTS, hash, LIGHTS_SHIFT);
    return { "--mesh-hue": hueOf(hash), "--mesh-key": lights.key, "--mesh-shade": lights.shade, "--mesh-rim": lights.rim };
};

export const NDEKO_AVATAR =
    "relative inline-flex size-8 shrink-0 select-none items-center justify-center overflow-hidden rounded-full align-middle text-caption font-medium text-muted-foreground hairline-ring ring-foreground/10";

export const NDEKO_AVATAR_IMAGE =
    "size-full object-cover transition-opacity duration-(--durations-normal) data-starting-style:opacity-0";

export const NDEKO_AVATAR_FALLBACK = "flex size-full items-center justify-center bg-muted";
