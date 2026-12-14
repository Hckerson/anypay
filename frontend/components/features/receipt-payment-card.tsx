import { ReceiptSignature } from "@/components/features/receipt-signature";
import { KarauiBadge } from "@/components/ui/karaui-badge";
import { RECEIPT_COPY } from "@/lib/receipt/constants";
import type { ReceiptRow } from "@/lib/receipt/sheet";
import { KARAUI_TONE_VARIANT } from "@/lib/ui/karaui-badge";
import { RECEIPT_CARD, RECEIPT_LABEL, RECEIPT_MUTED, staggerOf } from "@/lib/ui/receipt";

type ReceiptPaymentCardProps = { row: ReceiptRow; index: number };

export function ReceiptPaymentCard({ row, index }: ReceiptPaymentCardProps) {
    return (
        <li className={RECEIPT_CARD} style={staggerOf(index)}>
            <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
                <dt className={RECEIPT_LABEL}>{RECEIPT_COPY.paidWith}</dt>
                <dd className="min-w-0 text-end">
                    <span className="block font-medium">{row.amount}</span>
                    <span className={`block addr ${RECEIPT_MUTED}`}>{row.mint}</span>
                </dd>
                <dt className={RECEIPT_LABEL}>{RECEIPT_COPY.status}</dt>
                <dd className="text-end">
                    <KarauiBadge variant={KARAUI_TONE_VARIANT[row.mark.tone]} tone={row.mark.solid ? "solid" : "soft"}>
                        {row.mark.label}
                    </KarauiBadge>
                </dd>
                <dt className={RECEIPT_LABEL}>{RECEIPT_COPY.transaction}</dt>
                <dd className="text-end text-xs">
                    <ReceiptSignature signature={row.signature} />
                </dd>
                <dt className={RECEIPT_LABEL}>{RECEIPT_COPY.settledAs}</dt>
                <dd className="text-end font-medium tabular-nums">{row.settled}</dd>
            </dl>
        </li>
    );
}
