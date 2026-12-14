import { CopyButton } from "@/components/features/copy-button";
import { INVOICE_COPY } from "@/lib/invoice/constants";

export function InvoiceShareTarget({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex min-w-0 flex-col gap-(--gaps-xs)">
            <span className="text-label text-text">{label}</span>
            <div className="flex items-center gap-(--gaps-sm)">
                <span className="addr min-w-0 flex-1 truncate rounded-md border border-border bg-background-muted px-3 py-2 text-sm text-text-secondary select-all">
                    {value}
                </span>
                <CopyButton value={value} label={INVOICE_COPY.copy} copiedLabel={INVOICE_COPY.copied} />
            </div>
        </div>
    );
}
