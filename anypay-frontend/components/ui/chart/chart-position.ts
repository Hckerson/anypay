const TOOLTIP_OFFSET = 10;

function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(value, max));
}

function clippingBox(node: HTMLElement) {
    for (
        let parent = node.parentElement;
        parent;
        parent = parent.parentElement
    ) {
        const { overflowX, overflowY } = getComputedStyle(parent);
        if (overflowX !== "visible" || overflowY !== "visible") {
            return parent.getBoundingClientRect();
        }
    }
    return new DOMRect(0, 0, window.innerWidth, window.innerHeight);
}

function chartTooltipPosition(
    node: HTMLElement,
    origin: DOMRect,
    x: number,
    y: number,
    flip: boolean | undefined,
) {
    const bounds = clippingBox(node);
    const width = node.offsetWidth;
    const height = node.offsetHeight;
    const right = origin.left + x + TOOLTIP_OFFSET;
    const left = origin.left + x - TOOLTIP_OFFSET - width;
    const fitsRight = right + width <= bounds.right;
    const fitsLeft = left >= bounds.left;
    const across = flip
        ? fitsLeft || !fitsRight
            ? left
            : right
        : fitsRight || !fitsLeft
          ? right
          : left;
    const below = origin.top + y + TOOLTIP_OFFSET;
    const down =
        below + height <= bounds.bottom
            ? below
            : origin.top + y - TOOLTIP_OFFSET - height;
    return {
        toX: clamp(across, bounds.left, bounds.right - width) - origin.left,
        toY: clamp(down, bounds.top, bounds.bottom - height) - origin.top,
    };
}

export { chartTooltipPosition };
