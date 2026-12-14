"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { HOME_ROUTE } from "@/lib/constants";
import { ACTIONS_LABEL, DASHBOARD_SEARCH_LABEL, type DashboardTab, GO_TO_LABEL, SEARCH_KEYS } from "@/lib/dashboard/constants";
import { CREATE_INVOICE_LABEL } from "@/lib/site/constants";

const noop = () => () => {};
const isMacPlatform = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export function DashboardSearch({ tabs }: { tabs: readonly DashboardTab[] }) {
    const router = useRouter();
    const isMac = useSyncExternalStore(noop, isMacPlatform, () => true);
    const trigger = (
        <button
            type="button"
            aria-label={DASHBOARD_SEARCH_LABEL}
            aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
            className="inline-flex h-9 w-65 shrink-0 cursor-text items-center gap-2 rounded-lg border border-foreground/9 bg-background ps-3 pe-1.5 text-start text-sm text-text-muted transition-[border-color,box-shadow,background-color] duration-(--durations-fast) hover:border-foreground/16 hover:bg-background-alt motion-reduce:transition-none @max-bar-mid:w-9 @max-bar-mid:justify-center @max-bar-mid:p-0"
        >
            <HugeiconsIcon icon={Search01Icon} strokeWidth={2} className="size-3.75 shrink-0" />
            <span aria-hidden className="flex-1 truncate @max-bar-mid:hidden">{DASHBOARD_SEARCH_LABEL}</span>
            <span aria-hidden className="inline-flex h-5.5 items-center rounded-md border border-b-2 border-foreground/10 bg-background-alt px-1.5 text-micro font-semibold text-text-muted @max-bar-mid:hidden">
                {isMac ? SEARCH_KEYS.mac : SEARCH_KEYS.other}
            </span>
        </button>
    );
    return (
        <CommandDialog trigger={trigger} label={DASHBOARD_SEARCH_LABEL}>
            <Command variant="compact">
                <CommandInput />
                <CommandList>
                    <CommandEmpty />
                    <CommandGroup heading={ACTIONS_LABEL}>
                        <CommandItem value={CREATE_INVOICE_LABEL} onSelect={() => router.push(HOME_ROUTE)}>{CREATE_INVOICE_LABEL}</CommandItem>
                    </CommandGroup>
                    <CommandGroup heading={GO_TO_LABEL}>
                        {tabs.map((tab) => (
                            <CommandItem key={tab.href} value={tab.label} onSelect={() => router.push(tab.href)}>{tab.label}</CommandItem>
                        ))}
                    </CommandGroup>
                </CommandList>
            </Command>
        </CommandDialog>
    );
}
