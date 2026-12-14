export const LANDING_CREATE = {
    eyebrow: "Create",
    titleLead: "Make your first invoice.",
    titleRest: "It takes a wallet address and an amount.",
    shareTitle: "Then share it as a link, QR or Blink",
    shareLines: [
        "A link opens the checkout in any browser.",
        "The Solana Pay QR opens straight in a phone wallet.",
        "The Blink pays from any Blink client.",
    ],
} as const;

export const LANDING_PREVIEW = {
    eyebrow: "Preview",
    titleLead: "See it on a real wallet.",
    titleRest: "Read only. Nothing is signed.",
    body: "Paste any Solana mainnet address to see its tokens priced and checked, with the same safety badges your customers see.",
    cta: "Open the preview",
} as const;

export const LANDING_CLOSE = {
    titleLead: "Many tokens in.",
    titleRest: "One USDC payment out.",
    create: "Create an invoice",
    preview: "See it on a real wallet",
} as const;
