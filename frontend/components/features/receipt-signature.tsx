import { NEW_TAB_HINT } from "@/lib/constants";
import { RECEIPT_COPY } from "@/lib/receipt/constants";
import type { ReceiptRow } from "@/lib/receipt/sheet";
import { RECEIPT_LINK } from "@/lib/ui/receipt";

export function ReceiptSignature({ signature }: { signature: ReceiptRow["signature"] }) {
    if (!signature) return <span className="text-muted-foreground print:text-print-secondary">{RECEIPT_COPY.noSignature}</span>;
    return (
        <a href={signature.href} target="_blank" rel="noopener noreferrer" className={RECEIPT_LINK}>
            <span className="print:hidden">{signature.short}</span>
            <span className="hidden print:inline">{signature.full}</span>
            <span className="sr-only">
                , {RECEIPT_COPY.viewOnSolscan} {NEW_TAB_HINT}
            </span>
        </a>
    );
}
