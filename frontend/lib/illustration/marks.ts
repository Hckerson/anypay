export type DiscMark = "dot" | "ring" | "bar" | "chevron" | "diamond" | "plus";

export const DISC_MARKS: readonly DiscMark[] = [
    "dot",
    "ring",
    "bar",
    "chevron",
    "diamond",
    "plus",
];

export const discMark = (index: number): DiscMark =>
    DISC_MARKS[(index - 1 + DISC_MARKS.length) % DISC_MARKS.length];

export const markPath = (mark: DiscMark, s: number) => {
    switch (mark) {
        case "bar":
            return `M${-s},0 L${s},0`;
        case "chevron":
            return `M${-s * 0.7},${-s * 0.6} L${s * 0.3},0 L${-s * 0.7},${s * 0.6}`;
        case "diamond":
            return `M0,${-s} L${s},0 L0,${s} L${-s},0 Z`;
        case "plus":
            return `M${-s},0 L${s},0 M0,${-s} L0,${s}`;
        default:
            return "";
    }
};
