export const BILL_CHECKOUT_COPY = {
    region: "Bill",
    reference: (reference: string) => `Bill ${reference}`,
    usdcHint: "Settles in USDC",
    network: "Network",
} as const;

export const PRICE_HOLD_COPY = {
    region: "Your price",
    free: "Free",
    cancel: "Cancel",
    runningOut: "Your price runs out soon. Pay now or get a new price.",
    held: (seconds: number) => `Price held for ${seconds} more seconds`,
} as const;
