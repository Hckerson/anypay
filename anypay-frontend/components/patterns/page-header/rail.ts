const RAIL_MORE_WIDTH = 96;

export function getHiddenRailItems(
    rail: HTMLElement,
    activeId: string | undefined,
) {
    const gap = Number.parseFloat(getComputedStyle(rail).columnGap) || 0;
    const parts = (kind: string) => [
        ...rail.querySelectorAll<HTMLElement>(`:scope > [data-rail='${kind}']`),
    ];
    const items = parts("item").map((item) => ({
        id: item.dataset.railId ?? "",
        width: item.offsetWidth,
    }));
    const fixed = parts("fixed").reduce(
        (sum, item) => sum + item.offsetWidth + gap,
        0,
    );
    const ordered = [
        ...items.filter((item) => item.id === activeId),
        ...items.filter((item) => item.id !== activeId),
    ];
    const hiddenIn = (room: number) => {
        let used = fixed;
        const shown = new Set<string>();
        for (const item of ordered) {
            if (used + item.width > room) break;
            used += item.width + gap;
            shown.add(item.id);
        }
        return items
            .filter((item) => !shown.has(item.id))
            .map((item) => item.id);
    };
    if (hiddenIn(rail.clientWidth).length === 0) return [];
    const more = parts("more")[0]?.offsetWidth ?? RAIL_MORE_WIDTH;
    return hiddenIn(rail.clientWidth - more - gap);
}
