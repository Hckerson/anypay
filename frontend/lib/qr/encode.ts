import { dataCells, formatCells, functionPatterns, penalty } from "@/lib/qr/patterns";
import {
    EC_PER_BLOCK,
    ECL_BITS,
    MASKS,
    MAX_VERSION,
    MODE_BYTE,
    bch,
    blockLayout,
    byteCapacity,
    dataCodewords,
    rawModules,
    rsDivisor,
    rsRemainder,
} from "@/lib/qr/tables";
import type { QrCode } from "@/lib/types";

export { byteCapacity };

const FORMAT_MASK = 0x5412;
const FORMAT_POLY = 0x537;

export const encodeQr = (text: string): QrCode => {
    const bytes = Array.from(new TextEncoder().encode(text));
    let version = 1;
    while (version <= MAX_VERSION && bytes.length > byteCapacity(version)) version++;
    if (version > MAX_VERSION) throw new RangeError(`Too long for a QR code: ${bytes.length} bytes (max ${byteCapacity(MAX_VERSION)}).`);

    const capacity = dataCodewords(version) * 8;
    const bits: number[] = [];
    const push = (value: number, length: number) => {
        for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
    };
    push(MODE_BYTE, 4);
    push(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach((b) => push(b, 8));
    push(0, Math.min(4, capacity - bits.length));
    push(0, (8 - (bits.length % 8)) % 8);
    for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) push(pad, 8);
    const data = Array.from({ length: bits.length / 8 }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b) => (a << 1) | b, 0));

    const divisor = rsDivisor(EC_PER_BLOCK[version]);
    let offset = 0;
    const blocks = blockLayout(version).map((len) => {
        const chunk = data.slice(offset, (offset += len));
        return { data: chunk, ec: rsRemainder(chunk, divisor) };
    });
    const codewords: number[] = [];
    const longest = Math.max(...blocks.map((b) => b.data.length));
    for (let i = 0; i < longest; i++) blocks.forEach((b) => i < b.data.length && codewords.push(b.data[i]));
    for (let i = 0; i < divisor.length; i++) blocks.forEach((b) => codewords.push(b.ec[i]));

    const { size, grid, reserved } = functionPatterns(version);
    const cells = dataCells(size, reserved);
    const base = grid.map((row) => [...row]);
    cells.forEach(([x, y], i) => (base[y][x] = i < codewords.length * 8 && ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1));

    let best: QrCode | null = null;
    let bestScore = Infinity;
    MASKS.forEach((fn, mask) => {
        const modules = base.map((row) => [...row]);
        cells.forEach(([x, y]) => fn(x, y) && (modules[y][x] = !modules[y][x]));
        const format = bch((ECL_BITS << 3) | mask, FORMAT_POLY, 10) ^ FORMAT_MASK;
        const { first, second } = formatCells(size);
        first.forEach(([x, y], i) => (modules[y][x] = ((format >>> i) & 1) === 1));
        second.forEach(([x, y], i) => (modules[y][x] = ((format >>> i) & 1) === 1));
        const score = penalty(modules);
        if (score < bestScore) [best, bestScore] = [{ version, size, mask, modules }, score];
    });
    return best as unknown as QrCode;
};

export const decodeQr = (modules: boolean[][]): string | null => {
    const size = modules.length;
    const version = (size - 17) / 4;
    if (!Number.isInteger(version) || version < 1 || version > MAX_VERSION) return null;
    const { first } = formatCells(size);
    const format = first.reduce((acc, [x, y], i) => acc | ((modules[y][x] ? 1 : 0) << i), 0) ^ FORMAT_MASK;
    const mask = (format >>> 10) & 7;
    if (format >>> 13 !== ECL_BITS || bch(format >>> 10, FORMAT_POLY, 10) !== format) return null;

    const { reserved } = functionPatterns(version);
    const cells = dataCells(size, reserved);
    const total = Math.floor(rawModules(version) / 8);
    const codewords = Array.from({ length: total }, (_, i) =>
        cells.slice(i * 8, i * 8 + 8).reduce((acc, [x, y]) => (acc << 1) | (modules[y][x] !== MASKS[mask](x, y) ? 1 : 0), 0),
    );

    const lengths = blockLayout(version);
    const ecLen = EC_PER_BLOCK[version];
    const blocks = lengths.map(() => ({ data: [] as number[], ec: [] as number[] }));
    let k = 0;
    for (let i = 0; i < Math.max(...lengths); i++) lengths.forEach((len, b) => i < len && blocks[b].data.push(codewords[k++]));
    for (let i = 0; i < ecLen; i++) blocks.forEach((b) => b.ec.push(codewords[k++]));
    const divisor = rsDivisor(ecLen);
    if (blocks.some((b) => rsRemainder(b.data, divisor).some((v, i) => v !== b.ec[i]))) return null;

    const data = blocks.flatMap((b) => b.data);
    const bits = data.flatMap((byte) => Array.from({ length: 8 }, (_, i) => (byte >>> (7 - i)) & 1));
    let pos = 0;
    const read = (n: number) => bits.slice(pos, (pos += n)).reduce((a, b) => (a << 1) | b, 0);
    if (read(4) !== MODE_BYTE) return null;
    const length = read(version < 10 ? 8 : 16);
    if (pos + length * 8 > bits.length) return null;
    const bytes = Uint8Array.from({ length }, () => read(8));
    try {
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
        return null;
    }
};

