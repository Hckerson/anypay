export const ILLUSTRATION_TITLES = {
    hero: "Many token pieces stream along seams into one bill card that settles in USDC",
    share: "One bill fanning out into a link, a Solana Pay QR code and a Blink card",
    scan: "A wallet's token discs lined up, each with a safety shield",
    dust: "Up to three small token discs joining along a seam into one payment",
    noSol: "A relay pays the network fee and the buyer repays it inside one transaction",
    verified:
        "A receipt sheet with a closed seam and a stamp, checked against the chain",
    preview: "A magnifier over a wallet's holdings",
    broken: "Pieces that did not join and a broken seam",
    spotBill: "A bill priced in naira, dollars, euros or pounds",
    spotTokens: "Token pieces from one wallet",
    spotSettle: "USDC settled and checked on-chain",
} as const;

export const STAMP_LABEL = "PAID";

export const SHARE_LABELS = {
    link: "Link",
    qr: "Solana Pay QR",
    blink: "Blink",
} as const;

export const NO_SOL_LABELS = {
    fee: "Network fee",
    repay: "Repaid in USDC",
    one: "One transaction",
} as const;

export const CURRENCY_GLYPHS = ["₦", "$", "€", "£"] as const;
