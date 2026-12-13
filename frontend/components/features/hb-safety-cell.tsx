import { TokenSafetyMark } from "@/components/features/token-safety-mark";
import { PREVIEW_COPY, SAFETY_STATE_LABEL } from "@/lib/pay/picker-constants";
import type { RowSafety } from "@/lib/types/preview-safety";
import { HB_SAFETY_CELL } from "@/lib/ui/hb-crypto-table";

type HbSafetyCellProps = { safety: RowSafety; symbol: string; onCheck: () => void };

const ACTION = "font-medium text-primary underline-offset-4 hover:underline pointer-coarse:min-h-touch-min";

export function HbSafetyCell({ safety, symbol, onCheck }: HbSafetyCellProps) {
    if (safety.level) return <TokenSafetyMark level={safety.level} />;
    if (safety.pending) return <span className={HB_SAFETY_CELL}>{SAFETY_STATE_LABEL.checking}</span>;
    if (safety.failed) {
        return (
            <span className={HB_SAFETY_CELL}>
                <span className="text-text-secondary">{SAFETY_STATE_LABEL.failed}</span>
                <button
                    type="button"
                    className={ACTION}
                    aria-label={`${PREVIEW_COPY.retryCheck} ${symbol}`}
                    onClick={(event) => {
                        event.stopPropagation();
                        onCheck();
                    }}
                >
                    {PREVIEW_COPY.retryCheck}
                </button>
            </span>
        );
    }
    return (
        <span className={HB_SAFETY_CELL}>
            <span className="text-text-secondary">{SAFETY_STATE_LABEL.unchecked}</span>
            <button
                type="button"
                className={ACTION}
                aria-label={`${PREVIEW_COPY.check}: ${symbol}`}
                onClick={(event) => {
                    event.stopPropagation();
                    onCheck();
                }}
            >
                {PREVIEW_COPY.check}
            </button>
        </span>
    );
}
