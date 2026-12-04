import type { ChartMarkerAnchor } from "@/lib/types/chart";

const MARKER_CHAR_WIDTH = 6.6;
const MARKER_GAP = 9;
const MARKER_SPACE = 12;

function layoutChartMarkers(
    xs: number[],
    labels: string[],
    plot: { left: number; right: number },
): ChartMarkerAnchor[] | null {
    const anchors: ChartMarkerAnchor[] = [];
    let taken = plot.left - MARKER_SPACE;
    for (const [index, x] of xs.entries()) {
        const width = labels[index].length * MARKER_CHAR_WIDTH;
        const before = x - MARKER_GAP - width;
        if (before >= plot.left && before >= taken + MARKER_SPACE) {
            anchors.push("end");
            taken = x;
            continue;
        }
        const after = x + MARKER_GAP + width;
        if (after > plot.right || x < taken + MARKER_SPACE) return null;
        anchors.push("start");
        taken = after;
    }
    return anchors;
}

export { MARKER_GAP, layoutChartMarkers };
