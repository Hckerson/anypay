import { CoinGeckoAttribution } from "@/components/common/coin-gecko-attribution";
import { ReceiptActions } from "@/components/features/receipt/receipt-actions";

export function ReceiptProof() {
    return (
        <footer className="flex flex-col gap-md">
            <ReceiptActions />
            <CoinGeckoAttribution />
        </footer>
    );
}
