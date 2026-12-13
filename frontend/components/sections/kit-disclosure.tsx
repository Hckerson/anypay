"use client";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardPanel, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { KIT_OVERLAY } from "@/lib/data/kit";

export function KitDisclosure() {
    return (
        <Card className="w-full">
            <Collapsible defaultOpen>
                <CardHeader className="items-center">
                    <CardTitle>{KIT_OVERLAY.disclosure}</CardTitle>
                    <CardDescription>{KIT_OVERLAY.disclosureDescription}</CardDescription>
                    <CardAction>
                        <CollapsibleTrigger aria-label={KIT_OVERLAY.disclosureToggle} render={<Button size="icon-sm" variant="tonal" />}>
                            <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 transition-transform duration-(--durations-normal) in-data-panel-open:rotate-180" />
                        </CollapsibleTrigger>
                    </CardAction>
                </CardHeader>
                <CollapsiblePanel>
                    <CardPanel className="pt-0">
                        {KIT_OVERLAY.disclosureRows.map((row, index) => (
                            <div key={row.name}>
                                {index > 0 && <Separator />}
                                <div className="flex items-center justify-between py-2.5 text-base">
                                    <span className="font-medium text-foreground">{row.name}</span>
                                    <Badge size="sm" variant="secondary">{row.value}</Badge>
                                </div>
                            </div>
                        ))}
                    </CardPanel>
                </CollapsiblePanel>
            </Collapsible>
        </Card>
    );
}
