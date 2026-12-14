"use client";

import { useId, type CSSProperties } from "react";
import { AgentProgress } from "@/components/features/agent-progress";
import { ExcludedTokenRow } from "@/components/features/excluded-token-row";
import { HbHoldingDetail } from "@/components/features/hb-holding-detail";
import { HbHoldingRow } from "@/components/features/hb-holding-row";
import { HbHoldingsHead } from "@/components/features/hb-holdings-head";
import { Button } from "@/components/ui/button";
import type { PreviewResponseDto } from "@/lib/contract/schemas";
import { useHoldingsSafety } from "@/lib/hooks/use-holdings-safety";
import { PREVIEW_COPY } from "@/lib/pay/picker-constants";
import { PREVIEW_ANCHOR } from "@/lib/preview/constants";
import { DASH_COPY } from "@/lib/preview/copy";
import type { HoldingRow, HoldingSort, HoldingSortKey } from "@/lib/types/preview";
import { HB_CARD, HB_CARD_HEAD, HB_CARD_SUB, HB_CARD_TITLE } from "@/lib/ui/hb-crypto";
import { HB_EXCLUDED, HB_EXCLUDED_LIST, HB_TABLE } from "@/lib/ui/hb-crypto-table";

type PreviewHoldingsCardProps = {
    scan: PreviewResponseDto;
    rows: HoldingRow[];
    sort: HoldingSort;
    onSort: (key: HoldingSortKey) => void;
    selected: string | null;
    detailOpen: boolean;
    onPick: (mint: string) => void;
    onClose: () => void;
    masked: boolean;
};

const UNCHECKED = { level: null, result: undefined, requested: false, pending: false, failed: false };

export function PreviewHoldingsCard({ scan, rows, sort, onSort, selected, detailOpen, onPick, onClose, masked }: PreviewHoldingsCardProps) {
    const safety = useHoldingsSafety(scan.tokens);
    const detailId = useId();
    return (
        <section id={PREVIEW_ANCHOR.holdings} className={HB_CARD} style={{ "--d": 4 } as CSSProperties} aria-label={DASH_COPY.holdings}>
            <div className={HB_CARD_HEAD}>
                <div>
                    <h3 className={HB_CARD_TITLE}>{DASH_COPY.holdings}</h3>
                    <p className={HB_CARD_SUB}>{sort ? DASH_COPY.holdingsSub : `${DASH_COPY.holdingsSub} · ${DASH_COPY.serverOrder}`}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <AgentProgress running={safety.running} done={safety.done} total={safety.total} />
                    {safety.hasMore ? (
                        <Button variant="outline" size="xs" onClick={safety.checkNext} disabled={safety.running}>
                            {PREVIEW_COPY.checkNext}
                        </Button>
                    ) : null}
                </div>
            </div>
            <div className="-mx-1 overflow-x-auto px-1">
                <table className={HB_TABLE}>
                    <caption className="sr-only">{`${PREVIEW_COPY.caption} ${PREVIEW_COPY.readOnly}.`}</caption>
                    <HbHoldingsHead sort={sort} onSort={onSort} />
                    <tbody>
                        {rows.map((row, i) => {
                            const on = selected === row.option.mint;
                            const rowSafety = safety.of(row.option.mint) ?? UNCHECKED;
                            const check = () => safety.check(row.option.mint);
                            return [
                                <HbHoldingRow
                                    key={row.option.mint}
                                    row={row}
                                    index={i}
                                    selected={on}
                                    masked={masked}
                                    safety={rowSafety}
                                    detailId={detailId}
                                    onPick={() => onPick(row.option.mint)}
                                    onCheck={check}
                                />,
                                on && detailOpen ? (
                                    <HbHoldingDetail key={`${row.option.mint}-detail`} id={detailId} row={row} safety={rowSafety} masked={masked} onCheck={check} onClose={onClose} />
                                ) : null,
                            ];
                        })}
                    </tbody>
                </table>
            </div>
            {scan.excluded.length ? (
                <div className={HB_EXCLUDED}>
                    <p className="m-0 text-caption text-muted-foreground">{PREVIEW_COPY.unpricedCount(scan.excluded.length)}</p>
                    <ul className={HB_EXCLUDED_LIST} aria-label={DASH_COPY.excludedTitle}>
                        {scan.excluded.map((token) => (
                            <ExcludedTokenRow key={token.mint} token={token} />
                        ))}
                    </ul>
                </div>
            ) : null}
        </section>
    );
}
