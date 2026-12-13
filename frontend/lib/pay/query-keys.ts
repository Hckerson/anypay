import type { PreviewPlanRequestDto } from "@/lib/contract/schemas";

const ROOT = "pay";

export const payKeys = {
    all: [ROOT] as const,
    invoice: (id: string) => [ROOT, "invoice", id] as const,
    scan: (id: string, owner: string) => [ROOT, "scan", id, owner] as const,
    plan: (id: string, owner: string, sponsored: boolean) =>
        [ROOT, "plan", id, owner, sponsored] as const,
    previewPlan: (input: PreviewPlanRequestDto) =>
        [
            ROOT,
            "preview-plan",
            input.address,
            input.fiatCurrency,
            input.fiatMinor,
            input.sponsored ?? false,
        ] as const,
    status: (id: string) => [ROOT, "status", id] as const,
    quote: (id: string, owner: string, mint: string, sponsored: boolean) =>
        [ROOT, "quote", id, owner, mint, sponsored] as const,
    quoteBatch: (id: string, owner: string, sponsored: boolean, plan: string) =>
        [ROOT, "quote-batch", id, owner, sponsored, plan] as const,
    receipt: (id: string) => [ROOT, "receipt", id] as const,
    invoiceLimits: () => [ROOT, "invoice-limits"] as const,
    health: () => [ROOT, "health"] as const,
    fx: () => [ROOT, "fx"] as const,
    shareLinks: (id: string) => [ROOT, "share-links", id] as const,
    previewScan: (address: string) => [ROOT, "preview-scan", address] as const,
    safety: (mint: string) => [ROOT, "safety", mint] as const,
};
