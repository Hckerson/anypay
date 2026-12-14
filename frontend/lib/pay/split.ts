export const largestRemainder = (total: number, weights: number[], precision = 0): number[] => {
    const scale = 10 ** precision;
    const units = Math.round(total * scale);
    const sum = weights.reduce((a, b) => a + Math.max(0, b), 0);
    if (!weights.length) return [];
    const exact = weights.map((w) => (sum > 0 ? (Math.max(0, w) / sum) * units : units / weights.length));
    const parts = exact.map(Math.floor);
    let left = units - parts.reduce((a, b) => a + b, 0);
    const order = exact.map((x, i) => ({ i, frac: x - parts[i] })).sort((a, b) => b.frac - a.frac || a.i - b.i);
    for (let k = 0; left > 0; k++, left--) parts[order[k % order.length].i]++;
    return parts.map((p) => p / scale);
};

export const splitRemaining = (total: number, values: number[], precision = 0) => {
    const scale = 10 ** precision;
    const used = values.reduce((a, v) => a + Math.round((v || 0) * scale), 0);
    return (Math.round(total * scale) - used) / scale;
};

export const fillSplit = (template: string, values: Record<string, string>) =>
    template.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);

export const cleanShare = (text: string, precision: number) => {
    const clean = text.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
    const [int, frac] = clean.split(".");
    return frac === undefined || precision === 0 ? int : `${int}.${frac.slice(0, precision)}`;
};

export const mapFieldState = (input: { pending?: boolean; failed?: boolean; warning?: boolean; passed?: boolean }) => {
    if (input.pending) return "checking" as const;
    if (input.failed) return "failed" as const;
    if (input.warning) return "warning" as const;
    if (input.passed) return "passed" as const;
    return "idle" as const;
};
