"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { useEffect, useRef, type ReactNode } from "react";
import { SettingsTabsDot } from "@/components/patterns/settings-tabs-dot";
import type { SettingsNavItem } from "@/lib/types/settings";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { SETTINGS_TAB, SETTINGS_TAB_INDICATOR, SETTINGS_TAB_LIST, SETTINGS_TABS } from "@/lib/ui/settings";

type SettingsTabsProps<Id extends string> = {
    label: string;
    items: SettingsNavItem<Id>[];
    value: Id;
    onValueChange: (id: Id) => void;
    children: ReactNode;
};

export function SettingsTabs<Id extends string>({ label, items, value, onValueChange, children }: SettingsTabsProps<Id>) {
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const list = listRef.current;
        const active = list?.querySelector<HTMLElement>("[aria-selected=true]");
        if (!list || !active || list.scrollWidth <= list.clientWidth) return;
        const start = active.offsetLeft - parseFloat(getComputedStyle(list).paddingInlineStart);
        if (start < list.scrollLeft || active.offsetLeft + active.offsetWidth > list.scrollLeft + list.clientWidth) list.scrollLeft = start;
    }, [value]);

    function changeValue(nextValue: unknown) {
        const item = items.find((candidate) => candidate.id === nextValue);
        if (item) onValueChange(item.id);
    }

    return (
        <TabsPrimitive.Root value={value} onValueChange={changeValue} orientation="vertical" className={SETTINGS_TABS}>
            <TabsPrimitive.List ref={listRef} aria-label={label} className={SETTINGS_TAB_LIST}>
                {items.map((item) => (
                    <TabsPrimitive.Tab key={item.id} value={item.id} className={SETTINGS_TAB}>
                        <HugeiconsIcon icon={item.icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />
                        {item.label}
                        <SettingsTabsDot isShown={item.hasChanges} />
                    </TabsPrimitive.Tab>
                ))}
                <TabsPrimitive.Indicator className={SETTINGS_TAB_INDICATOR} />
            </TabsPrimitive.List>
            {children}
        </TabsPrimitive.Root>
    );
}
