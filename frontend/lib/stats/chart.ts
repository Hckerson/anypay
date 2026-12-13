import type { SignupPoint } from "@/lib/types/stats";

export const CHART = { height: 168, padTop: 10, padBottom: 22, axis: 34, samples: 180, minWidth: 200 } as const;

export const sampleCurve = (values: number[], count: number) => {
    const n = values.length;
    if (n === 1) return Array.from({ length: count }, () => values[0]);
    const at = (i: number) => values[Math.max(0, Math.min(n - 1, i))];
    return Array.from({ length: count }, (_, k) => {
        const u = (k / (count - 1)) * (n - 1);
        const i = Math.min(n - 2, Math.floor(u));
        const s = u - i;
        const p0 = at(i - 1);
        const p1 = at(i);
        const p2 = at(i + 1);
        const p3 = at(i + 2);
        return (
            0.5 *
            (2 * p1 +
                (-p0 + p2) * s +
                (2 * p0 - 5 * p1 + 4 * p2 - p3) * s * s +
                (-p0 + 3 * p1 - 3 * p2 + p3) * s * s * s)
        );
    });
};

export const niceStep = (raw: number) => {
    const pow = 10 ** Math.floor(Math.log10(raw));
    const unit = raw / pow;
    return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) * pow;
};

export const visibleTotal = (point: SignupPoint, visible: boolean[]) =>
    point.values.reduce((sum, value, s) => sum + (visible[s] ? value : 0), 0);

export const deltaOf = (current: number, base: number) => (base ? (current - base) / base : 0);

export const percentOf = (delta: number) => `${(Math.abs(delta) * 100).toFixed(1)}%`;

export const chartGeometry = (width: number, points: SignupPoint[], visible: boolean[], seriesCount: number) => {
    const n = points.length;
    const plotW = width - CHART.axis;
    const plotH = CHART.height - CHART.padTop - CHART.padBottom;
    const rawMax = Math.max(1, ...points.flatMap((p) => p.values.filter((_, i) => visible[i])));
    const step = niceStep(rawMax / 3);
    const max = Math.ceil((rawMax * 1.08) / step) * step;
    const xAt = (i: number) => CHART.axis + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);
    const yAt = (v: number) => CHART.padTop + plotH - (Math.max(0, Math.min(max, v)) / max) * plotH;
    const baseline = CHART.padTop + plotH;
    const paths = Array.from({ length: seriesCount }, (_, s) => {
        const ys = sampleCurve(
            points.map((p) => p.values[s] ?? 0),
            CHART.samples,
        );
        const line = ys
            .map((v, k) => `${k ? "L" : "M"}${(CHART.axis + (k / (CHART.samples - 1)) * plotW).toFixed(2)} ${yAt(v).toFixed(2)}`)
            .join(" ");
        return { line, area: `${line} L${(CHART.axis + plotW).toFixed(2)} ${baseline} L${CHART.axis} ${baseline} Z` };
    });
    const gridValues = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
    const xLabels = n > 2 ? [0, Math.floor((n - 1) / 2), n - 1] : points.map((_, i) => i);
    return { plotW, plotH, xAt, yAt, paths, gridValues, xLabels };
};

export const scrubIndex = (x: number, plotW: number, n: number) =>
    Math.max(0, Math.min(n - 1, Math.round(((x - CHART.axis) / plotW) * (n - 1))));

export const keyIndex = (key: string, active: number | null, n: number): number | null | undefined => {
    if (key === "ArrowRight") return Math.min(n - 1, (active ?? -1) + 1);
    if (key === "ArrowLeft") return Math.max(0, (active ?? n) - 1);
    if (key === "Home") return 0;
    if (key === "End") return n - 1;
    if (key === "Escape") return null;
    return undefined;
};
