import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { shortAddress } from "@/lib/address";
import { PREVIEW_COPY } from "@/lib/pay/picker-constants";
import { WALLET_COPY } from "@/lib/preview/copy";

type PreviewScanStateProps = {
    state: "scanning" | "error" | "empty" | "invalid";
    address: string | null;
    rateLimited?: boolean;
    onRetry?: () => void;
};

export function PreviewScanState({ state, address, rateLimited, onRetry }: PreviewScanStateProps) {
    if (state === "scanning") {
        return (
            <div className="flex flex-col gap-3" aria-busy>
                <p role="status" className="m-0 text-sm text-text-secondary">
                    {WALLET_COPY.scanning(address ? shortAddress(address) : "")}
                </p>
                <Skeleton className="h-170 w-full rounded-card" />
            </div>
        );
    }
    const message =
        state === "invalid" ? PREVIEW_COPY.invalid : state === "empty" ? PREVIEW_COPY.empty : rateLimited ? WALLET_COPY.rateLimited : PREVIEW_COPY.error;
    return (
        <div role={state === "error" || state === "invalid" ? "alert" : "status"} className="flex flex-col items-start gap-3 rounded-card border border-border bg-card p-6 text-sm text-text-secondary">
            <p className="m-0">{message}</p>
            {state === "error" && onRetry ? (
                <Button variant="outline" size="xs" onClick={onRetry}>
                    {PREVIEW_COPY.retryCheck}
                </Button>
            ) : null}
        </div>
    );
}
