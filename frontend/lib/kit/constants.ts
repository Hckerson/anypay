import { KIT_ROUTE } from "@/lib/constants";

export const KIT_TITLE = "Component kit";

export const KIT_INTRO = "Every component picked for AnyPay, in the order of the picks list. Local only.";

export const KIT_SECTIONS = {
    brief: "Brief",
    form: "Form",
    overlay: "Overlay",
    chrome: "Chrome",
    brand: "Brand",
} as const;

const source = (label: string, href: string) => ({ label, href });

export const KIT_SPECIMENS = {
    colours: { name: "Colours", source: source("Blue action palette", "") },
    fonts: { name: "Fonts", source: source("IBM Plex Sans + Mono", "https://www.ibm.com/plex/") },
    mark: { name: "Logo mark", source: source("Split-leg A", "") },
    addresses: { name: "Zero in addresses", source: source("Slashed zero", "") },
    button: { name: "Button", source: source("taut-ui/button", "https://taut-ui.com/docs/components/button") },
    field: { name: "Field + input", source: source("cubby-ui/field · taut-ui/input", "https://www.cubby-ui.dev/docs/components/field") },
    textarea: { name: "Note textarea", source: source("cubby-ui/textarea", "https://www.cubby-ui.dev/docs/components/textarea") },
    select: { name: "Currency select", source: source("cubby-ui/select", "https://www.cubby-ui.dev/docs/components/select") },
    segmented: { name: "Network / period switcher", source: source("iandefined/segmented-control", "https://ui.iandefined.com/docs/components/segmented-control") },
    switch: { name: "Fee-cover switch", source: source("cubby-ui/switch", "https://www.cubby-ui.dev/docs/components/switch") },
    checkbox: { name: "Checkbox", source: source("cubby-ui/checkbox", "https://www.cubby-ui.dev/docs/components/checkbox") },
    radio: { name: "Token-choice radio", source: source("cubby-ui/radio-group", "https://www.cubby-ui.dev/docs/components/radio-group") },
    dialog: { name: "Dialog", source: source("taut-ui/dialog", "https://taut-ui.com/docs/components/dialog") },
    alertDialog: { name: "Confirm dialog", source: source("taut-ui/alert-dialog", "https://taut-ui.com/docs/components/alert-dialog") },
    popover: { name: "Popover", source: source("ndeko/popover", "https://ui.ndekocode.dev/components/popover") },
    tooltip: { name: "Tooltip", source: source("shadcn/tooltip", "https://ui.shadcn.com/docs/components/base/tooltip") },
    collapsible: { name: "Disclosure", source: source("taut-ui/collapsible", "https://taut-ui.com/docs/components/collapsible") },
    toast: { name: "Toast", source: source("taut-ui/toast", "https://taut-ui.com/docs/components/toast") },
    statusTag: { name: "Status / safety badge", source: source("interior/status-tag", "https://www.interior.dev/docs/status-tag") },
    skeleton: { name: "Skeleton", source: source("taut-ui/skeleton", "https://taut-ui.com/docs/components/skeleton") },
    spinner: { name: "Spinner", source: source("taut-ui/spinner", "https://taut-ui.com/docs/components/spinner") },
    meter: { name: "Countdown / progress", source: source("interior/segment-meter", "https://www.interior.dev/docs/segment-meter") },
    separator: { name: "Separator", source: source("shadcn/separator", "https://ui.shadcn.com/docs/components/base/separator") },
    header: { name: "Public header", source: source("ndeko/navbar-03", "https://ui.ndekocode.dev/components/navbar#navbar-03") },
    footer: { name: "Footer", source: source("ndeko/footers-02", "https://ui.ndekocode.dev/blocks/footers") },
    frame: { name: "Dashboard frame", source: source("hyperblur/nav-app-header", "https://hyperblur.dev/effects/nav-app-header") },
    palette: { name: "Command palette", source: source("panelui/command", "https://panelui.dev/docs/web/components/command") },
    account: { name: "Account menu", source: source("dgit/account-menu", "https://ui.dgit.co/components/account-menu") },
    attribution: { name: "Data attribution", source: source("CoinGecko + GeckoTerminal", "https://www.coingecko.com/en/api") },
    shareSite: { name: "Share image: site", source: source("Next.js opengraph-image", "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image") },
    shareBill: { name: "Share image: bill", source: source("Next.js opengraph-image", "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image") },
} as const;

export const KIT_STATES = {
    default: "Default",
    invalid: "Invalid",
    disabled: "Disabled",
    loading: "Loading",
    framedAbove: "Framing this page above",
    framedBelow: "Framing this page below",
    cubbyControl: "cubby control",
    ours: "Ours",
    original: "Original",
    originalTitle: (name: string) => `Original ${name} on its source site`,
    blocked: "This site blocks embedding.",
    openOriginal: "Open the original",
    noOriginal: "Our own brief value, no upstream source.",
} as const;

export const KIT_FRAME_BLOCKED_HOSTS = ["ui.ndekocode.dev", "hyperblur.dev", "www.coingecko.com", "nextjs.org"] as const;

export const KIT_PREVIEW_ANCHOR_HOSTS = ["www.cubby-ui.dev", "ui.iandefined.com"] as const;

export const KIT_PREVIEW_ANCHOR = "#preview";

export const KIT_BILL_IMAGE_ROUTE = `${KIT_ROUTE}/bill-image`;
