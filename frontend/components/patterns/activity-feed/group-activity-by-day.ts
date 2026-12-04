import { dayIn, formatDayHeading } from "@/lib/format";

export function groupActivityByDay<T extends { at: Date }>(
    items: T[],
    now: Date,
    timeZone = "UTC",
) {
    const groups: { items: T[]; key: string; label: string }[] = [];
    for (const item of items) {
        const key = dayIn(item.at, timeZone);
        const group = groups.find((existing) => existing.key === key);
        if (group) group.items.push(item);
        else
            groups.push({
                items: [item],
                key,
                label: formatDayHeading(item.at, now, timeZone),
            });
    }
    return groups;
}
