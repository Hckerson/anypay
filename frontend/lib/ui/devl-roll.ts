export const DEVL_ROLL_SPRING = { type: "spring", stiffness: 280, damping: 34 } as const;

export const DEVL_ROLL_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const DEVL_ROLL = {
    root: "inline-flex whitespace-nowrap tabular-nums leading-none",
    glyphs: "inline-flex",
    wheel: "relative inline-block h-(--line-heights-devl-roll) overflow-hidden mask-(--masks-devl-roll)",
    spacer: "invisible block leading-(--line-heights-devl-roll)",
    face: "absolute inset-x-0 top-0 block h-(--line-heights-devl-roll) text-center leading-(--line-heights-devl-roll)",
    symbol: "inline-block h-(--line-heights-devl-roll) leading-(--line-heights-devl-roll)",
} as const;

export type DevlRollGlyph = { char: string; isDigit: boolean; key: string };

export const rollGlyphs = (text: string): DevlRollGlyph[] => {
    let place = 0;
    let other = 0;
    return [...text]
        .reverse()
        .map((char) => {
            const isDigit = char >= "0" && char <= "9";
            return { char, isDigit, key: isDigit ? `d${place++}` : `s${other++}${char}` };
        })
        .reverse();
};

export const faceOffset = (n: number, turn: number) => {
    let offset = (((n - turn) % 10) + 10) % 10;
    if (offset > 5) offset -= 10;
    return `${offset * 100}%`;
};

export const rollStep = (digit: number, target: number) => {
    let step = digit - (((target % 10) + 10) % 10);
    if (step > 5) step -= 10;
    else if (step < -5) step += 10;
    return step;
};
