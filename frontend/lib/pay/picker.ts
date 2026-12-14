import type { SafetyLevel, TokenOptionDto } from "@/lib/contract/schemas";

export type RankedOption = { option: TokenOptionDto; rank: number };

export type OptionGroups = {
    covers: RankedOption[];
    partial: RankedOption[];
};

export const safetyOf = (level: SafetyLevel | null): SafetyLevel =>
    level ?? "UNKNOWN";

export const isRisky = (option: TokenOptionDto): boolean =>
    option.safety === "RISKY";

export const groupOptions = (
    options: readonly TokenOptionDto[],
): OptionGroups => {
    const ranked = options.map((option, rank) => ({ option, rank }));
    return {
        covers: ranked.filter(({ option }) => option.covers),
        partial: ranked.filter(({ option }) => !option.covers),
    };
};

export const needsPlan = (options: readonly TokenOptionDto[]): boolean =>
    options.length > 0 && !options.some((option) => option.covers);

export const tokenLabel = (
    symbol: string | null,
    name: string | null,
    mint: string,
): string => symbol ?? name ?? `${mint.slice(0, 4)}…${mint.slice(-4)}`;

export const premiumPercent = (bps: number | null): string | null =>
    bps === null || bps <= 0
        ? null
        : `${(bps / 100).toFixed(bps < 100 ? 2 : 1)}%`;

const MICRO_PER_CENT = BigInt(10_000);

export const microToCents = (micro: string): string => {
    const value = BigInt(micro);
    const cents = value / MICRO_PER_CENT;
    return (
        value % MICRO_PER_CENT === BigInt(0) ? cents : cents + BigInt(1)
    ).toString();
};
