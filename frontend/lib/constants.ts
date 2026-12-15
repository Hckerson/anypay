export const SESSION_COOKIE = "session";

export const AUTH_ROUTE_PREFIX = "/auth";

export const LOGIN_ROUTE = `${AUTH_ROUTE_PREFIX}/login`;

export const REGISTER_ROUTE = `${AUTH_ROUTE_PREFIX}/register`;

export const FORGOT_PASSWORD_ROUTE = `${AUTH_ROUTE_PREFIX}/forgot-password`;

export const TERMS_ROUTE = "/terms";

export const PRIVACY_ROUTE = "/privacy";

export const HOME_ROUTE = "/";

export const DASHBOARD_ROUTE = "/dashboard";

export const PREVIEW_ROUTE = "/preview";

export const BILL_ROUTES = { pay: "/pay", receipt: "/receipt" } as const;

export const payRoute = (id: string) => `${BILL_ROUTES.pay}/${id}`;

export const receiptRoute = (id: string) => `${BILL_ROUTES.receipt}/${id}`;

export const PROTECTED_ROUTE_PREFIXES = [DASHBOARD_ROUTE];

export const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3400";

export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export const INVALID_CREDENTIALS = "Email or password is incorrect";

export const INVALID_REQUEST = "The request body is invalid";

export const REQUEST_FAILED = "The request could not be completed";

export const SESSION_UNAVAILABLE = "The account was created but sign-in failed";

export const RETRY_AFTER_HEADER = "Retry-After";

export const PASSWORD_MIN_LENGTH = 8;

export const PASSWORD_MAX_LENGTH = 72;

export const MOTION_DURATION = {
    fast: 0.12,
    normal: 0.2,
    slow: 0.32,
    slower: 0.48,
} as const;

export const MOTION_EASE = {
    in: [0.32, 0, 0.67, 0],
    out: [0.22, 1, 0.36, 1],
} as const;

export const MOTION_SPRING = {
    type: "spring",
    visualDuration: 0.32,
    bounce: 0,
} as const;

export const MOBILE_BREAKPOINT = 768;

export const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

export const HOVER_CAPABLE_QUERY = "(hover: hover) and (pointer: fine)";

export const MAIN_CONTENT_ID = "main";

export const SKIP_LINK_LABEL = "Skip to content";

export const CLOSE_LABEL = "Close";

export const ONLINE_NOTICE_MS = 3000;

export const ANNOUNCE_POLITENESS = ["polite", "assertive"] as const;

export const QUERY_STALE_MS = 15_000;

export const QUERY_DEFAULTS = {
    queries: {
        retry: false,
        refetchOnWindowFocus: false,
        staleTime: QUERY_STALE_MS,
    },
} as const;

export const ICON_STROKE_WIDTH = 1.5;

export const DEFAULT_FIAT_CURRENCY = "NGN";

export const USDC_SYMBOL = "USDC";

export const ADDRESS_VISIBLE_CHARS = 4;

export const ADDRESS_ELLIPSIS = "…";

export const COPY_ADDRESS_LABEL = "Copy address";

export const ADDRESS_COPIED = "Address copied";

export const COPY_FAILED = "Copy failed. Select the address and copy it.";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export const COPY_FEEDBACK_MS = 2000;

export const NEW_TAB_HINT = "(opens in a new tab)";

export const NETWORK_LABELS = {
    DEVNET: "Devnet · test money",
    MAINNET: "Mainnet",
} as const;

export const COINGECKO_ATTRIBUTION = "Powered by CoinGecko API";

export const COINGECKO_API_URL = "https://www.coingecko.com/en/api";

export const GECKOTERMINAL_ATTRIBUTION = "On-chain data provided by GeckoTerminal";

export const GECKOTERMINAL_URL = "https://www.geckoterminal.com";

export const ATTRIBUTION_LOGOS = {
    coingeckoApi: {
        alt: "CoinGecko API",
        width: 1000,
        height: 182,
        light: "/brand/coingecko-api-on-light.svg",
        dark: "/brand/coingecko-api-on-dark.svg",
    },
    geckoterminal: {
        alt: "GeckoTerminal",
        width: 1002,
        height: 191,
        light: "/brand/geckoterminal-on-light.svg",
        dark: "/brand/geckoterminal-on-dark.svg",
    },
} as const;

export const ATTRIBUTION_CREDITS = [
    { label: COINGECKO_ATTRIBUTION, href: COINGECKO_API_URL },
    { label: GECKOTERMINAL_ATTRIBUTION, href: GECKOTERMINAL_URL },
] as const;
