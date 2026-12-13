import { ReceiptSignature } from "@/components/features/receipt-signature";
import { KarauiBadge } from "@/components/ui/karaui-badge";
import type { ReceiptRow } from "@/lib/receipt/sheet";
import { KARAUI_TONE_VARIANT } from "@/lib/ui/karaui-badge";
import { RECEIPT_MUTED, RECEIPT_ROW, staggerOf } from "@/lib/ui/receipt";

type ReceiptPaymentRowProps = { row: ReceiptRow; index: number };

export function ReceiptPaymentRow({ row, index }: ReceiptPaymentRowProps) {
    return (
        <tr className={RECEIPT_ROW} style={staggerOf(index)}>
            <td className="py-2 pe-2">
                <span className="block font-medium">{row.amount}</span>
                <span className={`block addr ${RECEIPT_MUTED}`}>{row.mint}</span>
            </td>
            <td className="py-2 text-end">
                <KarauiBadge variant={KARAUI_TONE_VARIANT[row.mark.tone]} tone={row.mark.solid ? "solid" : "soft"}>
                    {row.mark.label}
                </KarauiBadge>
            </td>
            <td className="py-2 ps-2 text-end">
                <ReceiptSignature signature={row.signature} />
            </td>
            <td className="py-2 text-end font-medium tabular-nums">{row.settled}</td>
        </tr>
    );
}
