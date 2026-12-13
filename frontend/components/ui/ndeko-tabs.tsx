"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { NDEKO_TAB, NDEKO_TABS, NDEKO_TABS_INDICATOR, NDEKO_TABS_LIST, NDEKO_TABS_PANEL, type NdekoTabsListVariant } from "@/lib/ui/ndeko-tabs";
import { cn } from "@/lib/utils/cn";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

function NdekoTabs({ className, ...props }: WithClassName<TabsPrimitive.Root.Props>) {
    return <TabsPrimitive.Root data-slot="tabs" className={cn(NDEKO_TABS, className)} {...props} />;
}

type NdekoTabsListProps = WithClassName<TabsPrimitive.List.Props> & { variant?: NdekoTabsListVariant };

function NdekoTabsList({ className, variant = "underline", children, ...props }: NdekoTabsListProps) {
    return (
        <TabsPrimitive.List data-slot="tabs-list" data-variant={variant} className={cn("group/tabs-list", NDEKO_TABS_LIST[variant], className)} {...props}>
            {children}
            <TabsPrimitive.Indicator data-slot="tabs-indicator" className={NDEKO_TABS_INDICATOR[variant]} />
        </TabsPrimitive.List>
    );
}

function NdekoTabsTab({ className, ...props }: WithClassName<TabsPrimitive.Tab.Props>) {
    return <TabsPrimitive.Tab data-slot="tabs-tab" className={cn(NDEKO_TAB, className)} {...props} />;
}

function NdekoTabsPanel({ className, ...props }: WithClassName<TabsPrimitive.Panel.Props>) {
    return <TabsPrimitive.Panel data-slot="tabs-panel" className={cn(NDEKO_TABS_PANEL, className)} {...props} />;
}

export { NdekoTabs, NdekoTabsPanel as NdekoTabsContent, NdekoTabsList, NdekoTabsPanel, NdekoTabsTab, NdekoTabsTab as NdekoTabsTrigger };
