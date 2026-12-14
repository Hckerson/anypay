import { Mark } from "@/components/brand/mark";
import { Attribution } from "@/components/features/attribution";
import { CopyButton } from "@/components/features/copy-button";
import { ReceiptParty } from "@/components/features/receipt-party";
import { ReceiptStamp } from "@/components/features/receipt-stamp";
import { ReceiptStatusBadge } from "@/components/features/receipt-status-badge";
import { ReceiptActions } from "@/components/sections/receipt-actions";
import { ReceiptPayments } from "@/components/sections/receipt-payments";
import { ReceiptTotals } from "@/components/sections/receipt-totals";
import { SettleSeam } from "@/components/ui/settle-seam";
import { ADDRESS_COPIED, COPY_ADDRESS_LABEL } from "@/lib/constants";
import { RECEIPT_COPY, RECEIPT_IDS } from "@/lib/receipt/constants";
import type { ReceiptSheetModel } from "@/lib/receipt/sheet";
import { RECEIPT_MUTED, RECEIPT_RULE_PRINT, RECEIPT_SEAM, RECEIPT_SEAM_ROW, RECEIPT_SHEET } from "@/lib/ui/receipt";
import { SEAM_SEGMENTS } from "@/lib/ui/settle-seam";

export function ReceiptSheet({ sheet }: { sheet: ReceiptSheetModel }) {
    return (
        <article
            aria-labelledby={RECEIPT_IDS.heading}
            className={RECEIPT_SHEET}
        >
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden
                        className="bg-foreground text-background grid size-9 shrink-0 place-items-center rounded-xl"
                    >
                        <Mark tone="mono" variant="glyph" className="size-5" />
                    </span>
                    <div>
                        <h1
                            id={RECEIPT_IDS.heading}
                            className="text-h4 font-semibold tracking-tight"
                        >
                            {sheet.title}
                        </h1>
                        <p className={RECEIPT_MUTED}>
                            {sheet.reference
                                ? `${RECEIPT_COPY.invoice(sheet.reference)} · `
                                : null}
                            {sheet.issued ? (
                                <>
                                    {RECEIPT_COPY.issued}{" "}
                                    <time dateTime={sheet.issued.iso}>
                                        {sheet.issued.text}
                                    </time>{" "}
                                    ·{" "}
                                </>
                            ) : null}
                            {sheet.network}
                        </p>
                    </div>
                </div>
                <ReceiptStatusBadge
                    label={sheet.badge.label}
                    tone={sheet.badge.tone}
                />
            </header>
            <div className={RECEIPT_SEAM_ROW}>
                <SettleSeam data-moment="receipt-seam" joined={sheet.stamp.tone === "success" ? SEAM_SEGMENTS : 0} className={RECEIPT_SEAM} />
                <div aria-hidden className={RECEIPT_RULE_PRINT} />
                <ReceiptStamp stamp={sheet.stamp} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <ReceiptParty
                    title={RECEIPT_COPY.paidTo}
                    name={
                        <span className="addr">
                            {sheet.paidTo ?? RECEIPT_COPY.unavailable}
                        </span>
                    }
                    nameClassName="print:whitespace-normal"
                >
                    {sheet.paidTo ? (
                        <div className="mt-2 print:hidden">
                            <CopyButton
                                value={sheet.paidTo}
                                label={COPY_ADDRESS_LABEL}
                                copiedLabel={ADDRESS_COPIED}
                            />
                        </div>
                    ) : null}
                </ReceiptParty>
                <ReceiptParty
                    title={RECEIPT_COPY.note}
                    name={sheet.note}
                    nameClassName="whitespace-normal break-words"
                />
            </div>
            <ReceiptPayments rows={sheet.rows} />
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                <div
                    className={`flex max-w-56 flex-col items-start gap-2 ${RECEIPT_MUTED}`}
                >
                    <p>{sheet.body}</p>
                    <Attribution source="coingecko" />
                </div>
                <ReceiptTotals totals={sheet.totals} />
            </div>
            <ReceiptActions pay={sheet.pay} />
        </article>
    );
}
