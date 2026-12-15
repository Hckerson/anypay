export const REVEAL_SELECTOR = ".reveal";

export const REVEAL_ROOT_MARGIN = "0px 0px -8% 0px";

export const isBelowFold = (rect: DOMRectReadOnly, viewportHeight: number) =>
    rect.top >= viewportHeight;
