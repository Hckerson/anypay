export const DEMO_STATES = ["rest", "hover", "focus", "pressed", "disabled", "loading"] as const;

export type DemoState = (typeof DEMO_STATES)[number];

export const FIELD_STATES = ["rest", "hover", "focus", "disabled", "error"] as const;

export type FieldState = (typeof FIELD_STATES)[number];

export const STATE_LABEL: Record<DemoState | FieldState, string> = {
    rest: "Rest",
    hover: "Hover",
    focus: "Focus",
    pressed: "Pressed",
    disabled: "Disabled",
    loading: "Loading",
    error: "Error",
};

export const FORCED_STATES: ReadonlySet<string> = new Set(["hover", "focus", "pressed"]);

export const DESIGN_COPY = {
    title: "Design system",
    lede: "Every shared part on its tokens, in every state. Development only.",
    example: "Example",
    exampleNote: "Example data only. Names, amounts and statuses below are made up to show the parts.",
    forcedNote: "Hover, focus and pressed are forced in captures. On this page, point at or tab to the part in the Rest column.",
    sections: {
        foundations: { title: "Depth and radius", note: "Four depth levels and the radius ladder." },
        actions: { title: "Actions", note: "One button underneath every family. Press scales to 0.97; reduced motion keeps it at 1." },
        inputs: { title: "Inputs", note: "Control edges use border-dark; focus rings use the focus colour." },
        surfaces: { title: "Surfaces", note: "Cards, tables and empty states sit on depth levels 1 and 2." },
        layers: { title: "Floating layers", note: "Menus open instantly. Popovers grow from their trigger. Dialogs and toasts sit on level 4." },
        illustrations: { title: "Illustrations", note: "Ledger light: one 1.25 px line, navy ink on paper, luminous line on the navy stage. Pieces are abstract glyph discs; no logos, no prices." },
        seam: { title: "Settle seam", note: "Segmented while unpaid, joined when paid. The price hold drains in green, in real time. No prices are shown here.", advance: "Next step", reset: "Reset", start: "Start the hold", last: "Last ten seconds" },
        identity: { title: "Status and identity", note: "Status colours each keep one job. Identity colours never mean an action or a state." },
    },
} as const;

export const DEPTH_LEVELS = [
    { level: 1, surface: "Card", parts: "Cards, settings, empty states, auth card" },
    { level: 2, surface: "Card", parts: "Elevated cards, hovered elevated buttons" },
    { level: 3, surface: "Surface 3", parts: "Menus, popovers, select lists, unsaved bar" },
    { level: 4, surface: "Surface 4", parts: "Dialogs, command palette, toasts" },
] as const;

export const RADIUS_STEPS = [
    { name: "sm", px: "4px", parts: "Kbd, small marks" },
    { name: "md", px: "6px", parts: "Tooltips, menu items" },
    { name: "lg", px: "10px", parts: "Inputs, Ndeko controls" },
    { name: "xl", px: "12px", parts: "Popovers, compact empty state" },
    { name: "2xl", px: "16px", parts: "Dashboard cards" },
    { name: "card", px: "20px", parts: "Public cards" },
    { name: "dialog", px: "20px", parts: "Dialogs" },
    { name: "full", px: "pill", parts: "Buttons, badges" },
] as const;

export const BUTTON_VARIANTS = ["default", "secondary", "outline", "surface", "ghost", "elevated", "destructive", "destructive-outline", "link"] as const;

export const NDEKO_VARIANTS = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;

export const KARAUI_VARIANTS = ["primary", "secondary", "outline", "ghost"] as const;

export const INPUT_VARIANTS = ["filled", "outline", "outlined"] as const;

export const CARD_VARIANTS = ["default", "elevated", "filled", "outlined"] as const;

export const BADGE_VARIANTS = ["default", "secondary", "outline", "info", "success", "warning", "error", "destructive"] as const;

export const TAG_TONES = ["neutral", "primary", "info", "highlight", "warning", "success", "error"] as const;

export const SAFETY_LEVELS = ["SAFE", "CAUTION", "RISKY", "UNKNOWN"] as const;

export const EXAMPLE_PEOPLE = ["Ada Obi", "Tunde Bello", "Ngozi Eze", "Kemi Lawal", "Ifeanyi Okeke"] as const;

export const EXAMPLE_ROWS = [
    { name: "Ada Obi", bill: "Studio rent, March", amount: "₦250,000.00", status: "Paid", tone: "success" },
    { name: "Tunde Bello", bill: "Logo design", amount: "₦85,000.00", status: "Waiting", tone: "warning" },
    { name: "Ngozi Eze", bill: "Catering deposit", amount: "₦120,500.00", status: "Expired", tone: "neutral" },
] as const;

export const LAYER_COPY = {
    menu: "Dashboard menu",
    menuItems: ["Rename", "Duplicate", "Archive"],
    popover: "Public popover",
    popoverTitle: "Popover title",
    popoverBody: "Grows from the button that opened it.",
    select: ["Naira", "Cedi", "Shilling"],
    tooltip: "Tooltip",
    tooltipBody: "Opens on hover or focus",
    dialog: "Dialog",
    dialogTitle: "Rename bill",
    dialogBody: "Dialogs scale from 0.96 with ease-out and fade out in 140 ms.",
    alert: "Alert dialog",
    alertTitle: "Delete this bill?",
    alertBody: "This cannot be undone.",
    toast: "Toast",
    toastTitle: "Bill saved",
    toastBody: "Example toast on level 4.",
    cancel: "Cancel",
    confirm: "Save",
    remove: "Delete",
} as const;
