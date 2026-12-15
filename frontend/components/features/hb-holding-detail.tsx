import { SafetyDetail } from "@/components/sections/safety-detail";
import { Button } from "@/components/ui/button";
import { formatToken, formatUsdc } from "@/lib/money";
import { PREVIEW_COPY } from "@/lib/pay/picker-constants";
import { MASK_SHORT } from "@/lib/preview/constants";
import { DASH_COPY } from "@/lib/preview/copy";
import { fmtPrice, fmtShare, fmtSignedPercent } from "@/lib/preview/format";
import type { HoldingRow } from "@/lib/types/preview";
import type { RowSafety } from "@/lib/types/preview-safety";
import { HB_NUM } from "@/lib/ui/hb-crypto";
import { HB_DETAIL, HB_DETAIL_CELL, HB_DETAIL_FACTS, HB_DETAIL_TERM, HB_DETAIL_VALUE } from "@/lib/ui/hb-crypto-table";
import { cn } from "@/lib/utils/cn";

type HbHoldingDetailProps = {
    id: string;
    row: HoldingRow;
    safety: RowSafety;
    masked: boolean;
    onCheck: () => void;
    onClose: () => void;
};

const COLUMNS = 8;

export function HbHoldingDetail({ id, row, safety, masked, onCheck, onClose }: HbHoldingDetailProps) {
    const o = row.option;
    const facts = [
        { term: DASH_COPY.detailBalance, value: masked ? MASK_SHORT : formatToken(o.balanceBaseUnits, o.decimals, row.symbol) },
        { term: DASH_COPY.columns.value, value: masked ? MASK_SHORT : formatUsdc(o.valueUsdMicro) },
        { term: DASH_COPY.detailPrice, value: fmtPrice(row.price) },
        { term: DASH_COPY.columns.change, value: row.change === null ? "–" : fmtSignedPercent(row.change) },
        { term: DASH_COPY.detailShare, value: fmtShare(row.share) },
        { term: DASH_COPY.detailMint, value: o.mint },
    ];
    return (
        <tr id={id}>
            <td colSpan={COLUMNS} className={HB_DETAIL_CELL}>
                <div className={HB_DETAIL}>
                    <dl className={HB_DETAIL_FACTS}>
                        {facts.map((f) => (
                            <div key={f.term} className="contents">
                                <dt className={HB_DETAIL_TERM}>{f.term}</dt>
                                <dd className={cn(HB_DETAIL_VALUE, HB_NUM)} title={f.value}>
                                    {f.value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    <div className="min-w-0 whitespace-normal">
                        {safety.result || safety.pending || safety.failed ? (
                            <SafetyDetail safety={safety.result} pending={safety.pending} failed={safety.failed} onRetry={onCheck} onBack={onClose} />
                        ) : (
                            <Button variant="outline" size="xs" onClick={onCheck}>
                                {PREVIEW_COPY.check}
                            </Button>
                        )}
                    </div>
                </div>
            </td>
        </tr>
    );
}
