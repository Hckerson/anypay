const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
];

const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export const relativeTime = (iso: string, now: number = Date.now()): string => {
    const seconds = Math.round((Date.parse(iso) - now) / 1000);
    const unit = UNITS.find(([, size]) => Math.abs(seconds) >= size);
    return unit ? format.format(Math.round(seconds / unit[1]), unit[0]) : format.format(0, "second");
};
