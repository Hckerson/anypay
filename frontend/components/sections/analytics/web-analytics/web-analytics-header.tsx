"use client";

import {
    CompareToggle,
    type DateRangePreset,
    ExportMenu,
    FilterChip,
    FilterMenu,
    getDateRange,
    getPreviousRange,
} from "@/components/patterns/dashboard-header";
import { LiveDot } from "@/components/patterns/realtime";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
    COMPARE_LABEL,
    DEVICE_FILTER,
    EXPORT_FORMATS,
    FRESHNESS_PREFIX,
    RANGE_COPY,
    RANGE_GROUP_LABEL,
    RANGE_SEGMENTS,
} from "@/lib/analytics/constants";
import { formatDateRange, formatRelativeTime } from "@/lib/format";
import { IconDeviceMobile } from "@tabler/icons-react";

interface WebAnalyticsHeaderProps {
    compare: boolean;
    device: string | null;
    devices: string[];
    exportDisabled: boolean;
    now: Date;
    onCompareChange: (compare: boolean) => void;
    onDeviceChange: (device: string | null) => void;
    onExport: () => void;
    onPresetChange: (preset: DateRangePreset) => void;
    preset: DateRangePreset;
    title: string;
    today: Date;
    updatedAt: Date;
}

export function WebAnalyticsHeader(props: WebAnalyticsHeaderProps) {
    const { compare, device, devices, exportDisabled, now } = props;
    const { onCompareChange, onDeviceChange, onExport, onPresetChange } = props;
    const { preset, title, today, updatedAt } = props;
    const range = getDateRange(preset, today);

    return (
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div className="flex min-w-0 flex-col gap-1.5">
                <h1 className="text-2xl font-semibold tracking-tight">
                    {title}
                </h1>
                <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="text-foreground inline-flex items-center gap-1.5">
                        <LiveDot className="text-success" />
                        {FRESHNESS_PREFIX} {formatRelativeTime(updatedAt, now)}
                    </span>
                    <span aria-hidden className="hidden @2xl:inline">
                        ·
                    </span>
                    <span aria-live="polite" className="tabular-nums">
                        {formatDateRange(range)}
                        {compare &&
                            `, ${RANGE_COPY.comparedWith} ${formatDateRange(getPreviousRange(range))}`}
                    </span>
                </p>
            </div>
            <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-3 @3xl:w-auto">
                <ButtonGroup
                    aria-label={RANGE_GROUP_LABEL}
                    className="w-full @md:w-fit"
                >
                    {RANGE_SEGMENTS.map((segment) => (
                        <Button
                            key={segment.value}
                            aria-pressed={preset === segment.value}
                            className="not-aria-pressed:text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground flex-1 @md:flex-none"
                            onClick={() => onPresetChange(segment.value)}
                            variant="outline"
                        >
                            {segment.label}
                        </Button>
                    ))}
                </ButtonGroup>
                <CompareToggle
                    checked={compare}
                    label={COMPARE_LABEL}
                    onCheckedChange={onCompareChange}
                />
                <div className="flex items-center gap-2">
                    {device && (
                        <FilterChip
                            field={DEVICE_FILTER.field}
                            value={device}
                            onRemove={() => onDeviceChange(null)}
                        />
                    )}
                    <FilterMenu
                        allLabel={DEVICE_FILTER.all}
                        label={DEVICE_FILTER.field}
                        onValueChange={onDeviceChange}
                        options={devices}
                        value={device}
                    >
                        <IconDeviceMobile />
                        {device ? DEVICE_FILTER.change : DEVICE_FILTER.field}
                    </FilterMenu>
                </div>
                <ExportMenu
                    className="ml-auto @3xl:ml-0"
                    disabled={exportDisabled}
                    formats={EXPORT_FORMATS}
                    onExport={onExport}
                />
            </div>
        </header>
    );
}
