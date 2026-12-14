import { HOME_ROUTE, LOGIN_ROUTE, PREVIEW_ROUTE, REGISTER_ROUTE } from "@/lib/constants";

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

export const SOCIAL_LINKS = [
    { label: "AnyPay on GitHub", href: "https://github.com/Hckerson/anypay", icon: "github" },
    { label: "AnyPay on X", href: "#", icon: "x" },
    { label: "AnyPay on LinkedIn", href: "#", icon: "linkedin" },
] as const;

export const FOOTER_TAGLINE = "Bills in naira, paid in any Solana token, settled to you in USDC";

export const NEWSLETTER = {
    label: "Product updates",
    description: "One email a month with what shipped, each with an unsubscribe link",
    placeholder: "you@example.com",
    submit: "Subscribe",
    submitting: "Subscribing",
    subscribed: "You are subscribed",
    nextUpdate: { lead: "The next update goes to", end: "." },
    another: "Use another address",
    emptyError: "Enter an email address to subscribe",
    shapeError: "Check the address, it should look like name@example.com",
} as const;

export const NEWSLETTER_SUBMIT_DELAY_MS = 800;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const FOOTER_CATEGORIES = [
    {
        title: "Product",
        links: [
            { label: CREATE_INVOICE_LABEL, href: HOME_ROUTE },
            { label: PREVIEW_LABEL, href: PREVIEW_ROUTE },
            { label: "Checkout", href: "#" },
            { label: "Settlement", href: "#" },
            { label: "Pricing", href: "#" },
        ],
    },
    {
        title: "Resources",
        links: [
            { label: "Documentation", href: "#" },
            { label: "Supported tokens", href: "#" },
            { label: "Changelog", href: "#" },
            { label: "Status", href: "#" },
        ],
    },
    {
        title: "Account",
        links: [
            { label: SIGN_IN_LABEL, href: LOGIN_ROUTE },
            { label: REGISTER_LABEL, href: REGISTER_ROUTE },
            { label: "Contact", href: "#" },
        ],
    },
    {
        title: "Legal",
        links: [
            { label: "Privacy", href: "#" },
            { label: "Terms", href: "#" },
            { label: "Cookies", href: "#" },
        ],
    },
] as const;

export const copyrightLine = (year: number) => `© ${year} ${SITE_NAME}`;

export const SAMPLE_DATA_LABEL = "Sample data";
