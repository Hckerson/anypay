import { formatPercent } from "@/lib/format";
import type { BreakdownSegment } from "@/lib/types/breakdown";

const BREAKDOWN_OTHER_COLOR = "var(--color-border-dark)";

const BREAKDOWN_GROW =
    "min-w-0 basis-0 transition-[flex-grow,opacity] [transition-duration:var(--durations-slower),var(--durations-normal)] ease-(--timing-functions-out) motion-reduce:transition-none";

function getTotal(segments: BreakdownSegment[]) {
    return segments.reduce(
        (sum, segment) => sum + Math.max(0, segment.value),
        0,
    );
}

function formatShare(value: number, total: number, fractionDigits = 0) {
    return formatPercent(total > 0 ? value / total : 0, {
        maximumFractionDigits: fractionDigits,
        minimumFractionDigits: fractionDigits,
    });
}

function shareOf(segment: BreakdownSegment, total: number) {
    return total > 0 ? Math.max(0, segment.value) / total : 0;
}

function findSegmentIndex(
    marks: HTMLElement[],
    segments: BreakdownSegment[],
    clientX: number,
) {
    return marks.findIndex((mark, at) => {
        const next = marks[at + 1]?.getBoundingClientRect().left;
        const box = mark.getBoundingClientRect();
        return (
            segments[at].value > 0 &&
            clientX >= box.left &&
            clientX < (next ?? box.right + 1)
        );
    });
}

export {
    BREAKDOWN_GROW,
    BREAKDOWN_OTHER_COLOR,
    findSegmentIndex,
    formatShare,
    getTotal,
    shareOf,
};
