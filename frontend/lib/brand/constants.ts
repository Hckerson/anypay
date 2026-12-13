import { SITE_NAME } from "@/lib/site/constants";

export const MARK_VIEWBOX = "0 0 32 32";

export const MARK_PATHS = {
    full: {
        settled: "M13.6 3h4.8L29 29h-5z",
        pieces: [
            "M13.6 3h4.8l-4.08 10H9.52z",
            "M8.5 15.5h4.8l-2.24 5.5H6.26z",
            "M5.24 23.5h4.8L8 29H3z",
        ],
    },
    glyph: {
        settled: "M13.6 3h4.8L29 29h-5z",
        pieces: ["M13.6 3h4.8l-5.71 14H7.89z", "M6.67 20h4.8L8 29H3z"],
    },
} as const;

export type MarkVariant = keyof typeof MARK_PATHS;

export type MarkTone = "duo" | "mono";

export const MARK_GLYPH_MAX_PX = 20;

export const MARK_TILE_RADIUS_RATIO = 0.1875;

export const MARK_CLEAR_RATIO = 0.25;

export const MARK_TILE_INSET_RATIO = MARK_CLEAR_RATIO / 2;

export const ICON_PX = 32;

export const APPLE_ICON_PX = 180;

export const HOME_LINK_LABEL = "AnyPay home";

export const BRAND_TAGLINE = "Price in your currency. Get paid in USDC.";

export const TOKEN_FILE = "styles/tokens.css";

export const TILE_COLOR_ROLES = {
    fill: "--colors-accent",
    ink: "--colors-text-inverse",
} as const;

export const OG_SIZE = { width: 1200, height: 630 } as const;

export const OG_CONTENT_TYPE = "image/png";

export const OG_FONT_DIR = "assets/fonts/plex";

export const OG_SANS = "IBM Plex Sans";

export const OG_MONO = "IBM Plex Mono";

export const OG_FONT_FILES = [
    { file: "IBMPlexSans-Regular.woff", name: OG_SANS, weight: 400 },
    { file: "IBMPlexSans-Medium.woff", name: OG_SANS, weight: 500 },
    { file: "IBMPlexSans-SemiBold.woff", name: OG_SANS, weight: 600 },
    { file: "IBMPlexMono-Medium.woff", name: OG_MONO, weight: 500 },
] as const;

export const OG_COLOR_ROLES = {
    background: "--colors-background",
    surface: "--colors-background-alt",
    muted: "--colors-background-muted",
    border: "--colors-border",
    text: "--colors-text",
    secondary: "--colors-text-secondary",
    accent: "--colors-accent",
    inverse: "--colors-text-inverse",
} as const;

export type OgColors = Record<keyof typeof OG_COLOR_ROLES, string>;

export const OG_LAYOUT = {
    padding: 72,
    gap: 24,
    tile: 72,
    wordmark: 40,
    headline: 64,
    headlineMax: 740,
    amount: 104,
    label: 28,
    pillPadX: 20,
    pillPadY: 8,
    radius: 9999,
    rule: 2,
} as const;

export const OG_SITE_ALT = `${SITE_NAME}: ${BRAND_TAGLINE}`;

export const OG_BILL_ALT =
    "An AnyPay bill: the amount due, the network, and the wallet it pays to.";
