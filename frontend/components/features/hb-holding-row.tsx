import type { CSSProperties } from "react";
import { HbChangePill } from "@/components/features/hb-change-pill";
import { HbCoin } from "@/components/features/hb-coin";
import { HbSafetyCell } from "@/components/features/hb-safety-cell";
import { HbSpark } from "@/components/features/hb-spark";
import { MASK_SHORT } from "@/lib/preview/constants";
import { fmtAmount, fmtPrice, fmtShare } from "@/lib/preview/format";
import { formatUsdc } from "@/lib/money";
import type { HoldingRow } from "@/lib/types/preview";
import type { RowSafety } from "@/lib/types/preview-safety";
import { HB_DIR, HB_HIDE, HB_MASK, HB_NUM } from "@/lib/ui/hb-crypto";
import {
    HB_ALLOC,
    HB_ALLOC_TRACK,
    HB_ASSET,
    HB_ASSET_NAME,
    HB_ASSET_SYMBOL,
    HB_ASSET_SYMBOL_XS,
    HB_TD,
    HB_TR,
    HB_UNIT,
} from "@/lib/ui/hb-crypto-table";
import { cn } from "@/lib/utils/cn";

type HbHoldingRowProps = {
    row: HoldingRow;
    index: number;
    selected: boolean;
    masked: boolean;
    safety: RowSafety;
    detailId?: string;
    onPick: () => void;
    onCheck: () => void;
};

export function HbHoldingRow({ row, index, selected, masked, safety, detailId, onPick, onCheck }: HbHoldingRowProps) {
    const amount = Number(BigInt(row.option.balanceBaseUnits)) / 10 ** row.option.decimals;
    const dir = (row.change ?? 0) >= 0 ? "up" : "down";
    const bar = { "--w": fmtShare(row.share), "--c": `var(--colors-identity-${row.identity})`, animationDelay: `${index * 60}ms` } as CSSProperties;
    return (
        <tr className={HB_TR} data-on={selected} onClick={onPick}>
            <td className={HB_TD}>
                <button
                    type="button"
                    className={HB_ASSET}
                    aria-pressed={selected}
                    aria-controls={detailId}
                    onClick={(event) => {
                        event.stopPropagation();
                        onPick();
                    }}
                >
                    <HbCoin symbol={row.symbol} logoUrl={row.option.logoUrl} identity={row.identity} />
                    <span className="min-w-0">
                        <b className={HB_ASSET_NAME} title={row.name}>
                            {row.name}
                        </b>
                        <b className={HB_ASSET_SYMBOL_XS}>{row.symbol}</b>
                        <span className={HB_ASSET_SYMBOL}>{row.symbol}</span>
                    </span>
                </button>
            </td>
            <td className={cn(HB_TD, "text-start whitespace-normal")}>
                <HbSafetyCell safety={safety} symbol={row.symbol} onCheck={onCheck} />
            </td>
            <td className={cn(HB_TD, HB_NUM, HB_HIDE.xs)}>{fmtPrice(row.price)}</td>
            <td className={cn(HB_TD, HB_HIDE.xs)}>
                <HbChangePill value={row.change} />
            </td>
            <td className={cn(HB_TD, HB_NUM, HB_HIDE.sm)}>
                {masked ? MASK_SHORT : fmtAmount(amount)} <span className={HB_UNIT}>{row.symbol}</span>
            </td>
            <td className={cn(HB_TD, HB_NUM)}>{masked ? <span className={HB_MASK}>${MASK_SHORT}</span> : formatUsdc(row.option.valueUsdMicro)}</td>
            <td className={cn(HB_TD, HB_HIDE.md)}>
                <span className={cn(HB_ALLOC, HB_NUM)}>
                    <i className={HB_ALLOC_TRACK} style={bar} />
                    {fmtShare(row.share)}
                </span>
            </td>
            <td className={cn(HB_TD, HB_HIDE.sm, HB_DIR[dir])}>{row.week.length > 1 ? <HbSpark values={row.week} /> : <span className="text-muted-foreground">–</span>}</td>
        </tr>
    );
}
