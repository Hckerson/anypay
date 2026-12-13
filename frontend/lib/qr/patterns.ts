import { alignmentPositions, bch } from "@/lib/qr/tables";

const FINDER_CENTRES = (size: number) => [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
];

export const functionPatterns = (version: number) => {
    const size = version * 4 + 17;
    const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
    const reserved = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
    const set = (x: number, y: number, dark: boolean) => {
        grid[y][x] = dark;
        reserved[y][x] = true;
    };
    for (let i = 0; i < size; i++) {
        set(6, i, i % 2 === 0);
        set(i, 6, i % 2 === 0);
    }
    for (const [cx, cy] of FINDER_CENTRES(size)) {
        for (let dy = -4; dy <= 4; dy++)
            for (let dx = -4; dx <= 4; dx++) {
                const x = cx + dx;
                const y = cy + dy;
                const d = Math.max(Math.abs(dx), Math.abs(dy));
                if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
            }
    }
    const align = alignmentPositions(version);
    align.forEach((ay, i) =>
        align.forEach((ax, j) => {
            const corner = (i === 0 && j === 0) || (i === 0 && j === align.length - 1) || (i === align.length - 1 && j === 0);
            if (corner) return;
            for (let dy = -2; dy <= 2; dy++)
                for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }),
    );
    for (let i = 0; i < 9; i++) {
        if (i !== 6) set(8, i, false);
        if (i !== 6) set(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
        set(size - 1 - i, 8, false);
        set(8, size - 1 - i, false);
    }
    set(8, size - 8, true);
    if (version >= 7) {
        const bits = bch(version, 0x1f25, 12);
        for (let i = 0; i < 18; i++) {
            const dark = ((bits >>> i) & 1) === 1;
            const a = size - 11 + (i % 3);
            const b = Math.floor(i / 3);
            set(a, b, dark);
            set(b, a, dark);
        }
    }
    return { size, grid, reserved };
};

export const formatCells = (size: number) => {
    const first: [number, number][] = [];
    const second: [number, number][] = [];
    for (let i = 0; i <= 5; i++) first.push([8, i]);
    first.push([8, 7], [8, 8], [7, 8]);
    for (let i = 9; i < 15; i++) first.push([14 - i, 8]);
    for (let i = 0; i < 8; i++) second.push([size - 1 - i, 8]);
    for (let i = 8; i < 15; i++) second.push([8, size - 15 + i]);
    return { first, second };
};

export const dataCells = (size: number, reserved: boolean[][]) => {
    const cells: [number, number][] = [];
    for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (let v = 0; v < size; v++) {
            for (let j = 0; j < 2; j++) {
                const x = right - j;
                const upward = ((right + 1) & 2) === 0;
                const y = upward ? size - 1 - v : v;
                if (!reserved[y][x]) cells.push([x, y]);
            }
        }
    }
    return cells;
};

const FINDER_LIKE = /(?=10111010000|00001011101)/g;

export const penalty = (m: boolean[][]) => {
    const size = m.length;
    let score = 0;
    const lines = [...m, ...m[0].map((_, x) => m.map((row) => row[x]))];
    for (const line of lines) {
        let run = 1;
        for (let i = 1; i <= size; i++) {
            if (i < size && line[i] === line[i - 1]) run++;
            else {
                if (run >= 5) score += run - 2;
                run = 1;
            }
        }
        const s = line.map((d) => (d ? "1" : "0")).join("");
        score += 40 * (s.match(FINDER_LIKE) ?? []).length;
    }
    for (let y = 0; y < size - 1; y++)
        for (let x = 0; x < size - 1; x++) {
            const c = m[y][x];
            if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) score += 3;
        }
    const dark = m.flat().filter(Boolean).length;
    score += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    return score;
};
