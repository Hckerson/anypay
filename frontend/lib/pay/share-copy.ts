export const QR_MESSAGES = {
    hidden: "The link contains hidden spaces or invisible characters, so the code won't open what you see.",
    hiddenFix: "Remove them",
    local: "{host} only exists on your computer or network. A phone that scans this gets an error.",
    staging: "{host} looks like a staging site, not the live one.",
    publicFix: "Use {host}",
    http: "It opens over plain http, so phones may warn and the page can be tampered with.",
    httpFix: "Use https",
    dense: "Long link, dense code ({modules} dots): it needs printing large and scans slowly.",
    denseFix: "Remove tracking ({modules})",
    tooLong: "This link is too long to fit in a QR code at all.",
};

export type QrMessages = typeof QR_MESSAGES;

export const QR_SHARE_COPY = {
    verifiedText: "Scans back as exactly these {count} characters · {modules} · print ≥ {print}",
    mismatchText: "This code doesn't scan back as the link above. Don't share it.",
    codeLabel: (url: string) => `QR code for ${url}`,
    radius: [
        { tone: "neutral", label: "Anyone who scans it can pay" },
        { tone: "neutral", label: "Scanning is free" },
        { tone: "warning", label: "Opens this bill only" },
        { tone: "warning", label: "Anyone who sees the screen can scan it" },
    ],
    consequence: "A photo of the code opens the same bill as the link.",
    hiddenMark: "␣",
    unicode: (code: string) => `U+${code}`,
} as const;

export const QR_SHARE_SIZE = 176;

export const QR_DENSE_VERSION = 7;

export const QR_QUIET_ZONE = 4;

export const QR_PRINT_MM_PER_MODULE = 0.4;
