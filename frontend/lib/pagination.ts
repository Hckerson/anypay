export type PageSlot = number | "gap-start" | "gap-end";

export const PAGINATION_COPY = {
    label: "Pagination",
    previous: "Previous page",
    next: "Next page",
    page: (n: number) => `Page ${n}`,
    select: "Page",
    of: (count: number) => `of ${count}`,
} as const;

export const clampPage = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const buildSlots = (total: number, page: number, siblings: number, boundaries: number): PageSlot[] => {
    const keep = new Set<number>();
    for (let i = 1; i <= Math.min(boundaries, total); i += 1) {
        keep.add(i);
        keep.add(total - i + 1);
    }
    for (let i = page - siblings; i <= page + siblings; i += 1) {
        if (i >= 1 && i <= total) keep.add(i);
    }
    keep.add(page);
    const sorted = [...keep].sort((a, b) => a - b);
    const slots: PageSlot[] = [];
    sorted.forEach((n, index) => {
        const prev = sorted[index - 1];
        if (prev !== undefined) {
            const gap = n - prev;
            if (gap === 2) slots.push(prev + 1);
            else if (gap > 2) slots.push(n < page ? "gap-start" : "gap-end");
        }
        slots.push(n);
    });
    return slots;
};
