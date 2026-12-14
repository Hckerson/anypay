import { HOME_ROUTE, PREVIEW_ROUTE } from "@/lib/constants";

export const SITE_NAME = "AnyPay";

export const SITE_DESCRIPTION =
    "Price a bill in naira, dollars, euros or pounds. Your customer pays with any Solana token, and you get USDC.";

export const TITLE_TEMPLATE = `%s · ${SITE_NAME}`;

export const NOT_FOUND_TITLE = "Page not found";

export const NOT_FOUND_BODY =
    "The page you asked for does not exist or has moved.";

export const ERROR_TITLE = "Something went wrong";

export const ERROR_BODY =
    "The page hit an error. Try again, or go back to where you were.";

export const RETRY_LABEL = "Try again";

export const HOME_LABEL = "Go home";

export const LOADING_LABEL = "Loading";

export const CREATE_INVOICE_LABEL = "Create an invoice";

export const SIGN_IN_LABEL = "Sign in";

export const REGISTER_LABEL = "Register";

export const PREVIEW_LABEL = "See it on a wallet";

export const FOOTER_NAV_LABEL = "Footer";

export const GITHUB_URL = "https://github.com/Hckerson/anypay";

export const LIVE_API_ORIGIN = "https://anypay-backend.vercel.app";

export const SOCIAL_LINKS = [
    { label: "AnyPay on GitHub", href: GITHUB_URL, icon: "github" },
] as const;

export const FOOTER_TAGLINE =
    "Bills in naira, paid in any Solana token, settled to you in USDC";

export const FOOTER_CATEGORIES = [
    {
        title: "Product",
        links: [
            { label: CREATE_INVOICE_LABEL, href: `${HOME_ROUTE}#create` },
            { label: PREVIEW_LABEL, href: PREVIEW_ROUTE },
        ],
    },
    {
        title: "Developers",
        links: [
            { label: "Source on GitHub", href: GITHUB_URL },
            { label: "Live API health", href: `${LIVE_API_ORIGIN}/api/health` },
            { label: "Live exchange rates", href: `${LIVE_API_ORIGIN}/api/fx` },
            { label: "Blink rules", href: `${LIVE_API_ORIGIN}/actions.json` },
        ],
    },
] as const;

export const copyrightLine = (year: number) => `© ${year} ${SITE_NAME}`;

export const SAMPLE_DATA_LABEL = "Sample data";
