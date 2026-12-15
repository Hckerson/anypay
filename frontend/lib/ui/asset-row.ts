export const ASSET_ROW_SIZES = {
    default: {
        root: "gap-4 px-1 py-3",
        identity: "gap-3",
        name: "text-lg font-medium leading-tight",
        secondary: "text-sm",
        value: "text-lg",
        valueWeight: "font-semibold",
        valueGap: "gap-1",
        logo: "xl",
        network: "xs",
    },
    sm: {
        root: "gap-3 px-3 py-2.5",
        identity: "gap-3",
        name: "text-base font-medium",
        secondary: "text-caption",
        value: "text-base",
        valueWeight: "font-medium",
        valueGap: "gap-0",
        logo: "md",
        network: "xs",
    },
} as const;

export type AssetRowSize = keyof typeof ASSET_ROW_SIZES;

export const LOGO_SIZES = {
    xs: "size-5 text-micro",
    sm: "size-6 text-micro",
    md: "size-8 text-caption",
    lg: "size-10 text-base",
    xl: "size-12 text-lg",
} as const;

export type LogoSize = keyof typeof LOGO_SIZES;

export const LOGO_PIXELS: Record<LogoSize, number> = { xs: 20, sm: 24, md: 32, lg: 40, xl: 48 };

export const NETWORK_SIZES = {
    xs: "size-5 text-micro",
    sm: "size-6 text-micro",
    md: "size-8 text-micro",
    lg: "size-10 text-caption",
    xl: "size-12 text-sm",
} as const;

export const NETWORK_MAX_CHARS: Record<LogoSize, number> = { xs: 3, sm: 3, md: 4, lg: 4, xl: 4 };

export const LOGO_TILE = "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium text-muted-foreground";

export const LOGO_TILE_FILL = "border border-border bg-muted";

export const TREND_CLASSES = {
    down: "text-error",
    neutral: "text-muted-foreground",
    up: "text-success",
} as const;

export type Trend = keyof typeof TREND_CLASSES;

export const ASSET_FALLBACK = "--";

export const pixelFont = (size: number, ratio: number, floor: number) => Math.max(floor, Math.round(size * ratio));
