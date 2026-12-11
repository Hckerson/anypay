import { ReceiptLegRow } from "@/components/features/receipt/receipt-leg-row";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ReceiptPaymentDto } from "@/lib/contract/schemas";
import { RECEIPT_COPY, RECEIPT_IDS } from "@/lib/receipt/constants";
import type { Network } from "@/lib/wallet/config";

type ReceiptLegsProps = {
    legs: ReceiptPaymentDto[];
    network: Network;
};

const HEAD_CLASS = "pb-sm text-caption font-medium text-text-secondary";

export function ReceiptLegs({ legs, network }: ReceiptLegsProps) {
    if (!legs.length) return null;

    return (
        <section aria-labelledby={RECEIPT_IDS.legs}>
            <Card size="sm">
                <CardHeader>
                    <h2
                        id={RECEIPT_IDS.legs}
                        className="cn-font-heading text-sm font-medium"
                    >
                        {RECEIPT_COPY.legsTitle}
                    </h2>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <table className="w-full border-collapse text-start">
                        <caption className="sr-only">{RECEIPT_COPY.legsCaption}</caption>
                        <thead>
                            <tr className="border-b border-border">
                                <th scope="col" className={`${HEAD_CLASS} pe-md text-start`}>
                                    {RECEIPT_COPY.paidWith}
                                </th>
                                <th scope="col" className={`${HEAD_CLASS} pe-md text-end`}>
                                    {RECEIPT_COPY.settledAs}
                                </th>
                                <th scope="col" className={`${HEAD_CLASS} text-start`}>
                                    {RECEIPT_COPY.transaction}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {legs.map((leg, index) => (
                                <ReceiptLegRow
                                    key={leg.signature ?? `${leg.mint}-${index}`}
                                    leg={leg}
                                    network={network}
                                />
                            ))}
                        </tbody>
                    </table>
                </CardContent>
            </Card>
        </section>
    );
}
