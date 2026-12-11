import { Address } from "@/components/common/address";
import { Amount } from "@/components/common/amount";
import { LegStatusMark } from "@/components/features/receipt/leg-status-mark";
import type { ReceiptPaymentDto } from "@/lib/contract/schemas";
import { explorerTxUrl } from "@/lib/explorer";
import { RECEIPT_COPY } from "@/lib/receipt/constants";
import type { Network } from "@/lib/wallet/config";

type ReceiptLegRowProps = {
    leg: ReceiptPaymentDto;
    network: Network;
};

export function ReceiptLegRow({ leg, network }: ReceiptLegRowProps) {
    return (
        <tr
            data-status={leg.status}
            className="border-b border-border-light last:border-b-0 data-[status=FAILED]:bg-error-light"
        >
            <td className="py-sm pe-md align-top">
                {leg.symbol ? (
                    <Amount
                        value={leg.inBaseUnits}
                        kind="token"
                        decimals={leg.decimals}
                        symbol={leg.symbol}
                        size="sm"
                    />
                ) : (
                    <span className="flex flex-col gap-xs">
                        <Amount
                            value={leg.inBaseUnits}
                            kind="token"
                            decimals={leg.decimals}
                            size="sm"
                        />
                        <Address value={leg.mint} className="text-caption text-text-secondary" />
                    </span>
                )}
            </td>
            <td className="py-sm pe-md text-end align-top">
                {leg.usdcDeltaMinor ? (
                    <Amount value={leg.usdcDeltaMinor} kind="usdc" size="sm" />
                ) : (
                    <span className="text-sm text-text-secondary">
                        {RECEIPT_COPY.notSettled}
                    </span>
                )}
            </td>
            <td className="py-sm align-top">
                <span className="flex flex-col items-start gap-xs">
                    <LegStatusMark status={leg.status} />
                    {leg.signature ? (
                        <Address
                            value={leg.signature}
                            href={explorerTxUrl(leg.signature, network)}
                            copy
                            className="text-caption"
                        />
                    ) : (
                        <span className="text-caption text-text-secondary">
                            {RECEIPT_COPY.noSignature}
                        </span>
                    )}
                </span>
            </td>
        </tr>
    );
}
