"use client";

import { useEffect, useState } from "react";
import { HoldSeam } from "@/components/features/hold-seam";
import { PriceHoldTimer } from "@/components/features/price-hold-timer";
import { Button } from "@/components/ui/button";
import { DESIGN_COPY } from "@/lib/design/copy";
import { QUOTE_LOCK_SECONDS } from "@/lib/pay/pay-copy";
import { DETAIL_PANEL } from "@/lib/ui/bill-checkout";
import { cn } from "@/lib/utils/cn";

const TICK_MS = 1000;

const LAST_SECONDS = 10;

export function DesignHoldDemo() {
    const [left, setLeft] = useState(QUOTE_LOCK_SECONDS);
    const [running, setRunning] = useState(false);
    useEffect(() => {
        if (!running || left === 0) return;
        const id = setTimeout(() => setLeft((value) => value - 1), TICK_MS);
        return () => clearTimeout(id);
    }, [running, left]);
    return (
        <div className="flex max-w-md flex-col gap-(--gaps-lg)">
            <div data-demo="price-hold" className={cn(DETAIL_PANEL, "relative overflow-hidden")}>
                <HoldSeam share={left / QUOTE_LOCK_SECONDS} />
                <PriceHoldTimer secondsLeft={left} />
            </div>
            <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => { setLeft(QUOTE_LOCK_SECONDS); setRunning(true); }}>
                    {DESIGN_COPY.sections.seam.start}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => { setLeft(LAST_SECONDS); setRunning(true); }}>
                    {DESIGN_COPY.sections.seam.last}
                </Button>
            </div>
        </div>
    );
}
