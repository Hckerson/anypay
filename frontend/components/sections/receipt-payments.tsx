import { ReceiptPaymentCard } from "@/components/features/receipt-payment-card";
import { ReceiptPaymentRow } from "@/components/features/receipt-payment-row";
import { RECEIPT_COPY } from "@/lib/receipt/constants";
import type { ReceiptRow } from "@/lib/receipt/sheet";
import { RECEIPT_HEAD_ROW, RECEIPT_MUTED } from "@/lib/ui/receipt";

export function ReceiptPayments({ rows }: { rows: ReceiptRow[] }) {
    if (rows.length === 0) return <p className={`mt-4 border-y border-border py-2 ${RECEIPT_MUTED}`}>{RECEIPT_COPY.noPayments}</p>;
    return (
        <>
            <table className="mt-4 hidden w-full border-collapse text-base sm:table print:table">
                <caption className="sr-only">{RECEIPT_COPY.legsCaption}</caption>
                <thead>
                    <tr className={RECEIPT_HEAD_ROW}>
                        <th scope="col" className="py-2 text-start font-medium">
                            {RECEIPT_COPY.paidWith}
                        </th>
                        <th scope="col" className="w-28 py-2 text-end font-medium">
                            {RECEIPT_COPY.status}
                        </th>
                        <th scope="col" className="w-32 py-2 text-end font-medium">
                            {RECEIPT_COPY.transaction}
                        </th>
                        <th scope="col" className="w-24 py-2 text-end font-medium">
                            {RECEIPT_COPY.settledAs}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => (
                        <ReceiptPaymentRow key={row.key} row={row} index={index} />
                    ))}
                </tbody>
            </table>
            <ul aria-label={RECEIPT_COPY.legsTitle} className="mt-4 flex flex-col gap-2 sm:hidden print:hidden">
                {rows.map((row, index) => (
                    <ReceiptPaymentCard key={row.key} row={row} index={index} />
                ))}
            </ul>
        </>
    );
}
