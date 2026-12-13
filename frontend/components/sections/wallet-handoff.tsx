"use client";

import { useEffect, useState, type CSSProperties, type HTMLAttributes } from "react";
import { WalletHandoffCopy } from "@/components/sections/wallet-handoff-copy";
import { WalletHandoffVisual } from "@/components/sections/wallet-handoff-visual";
import { HANDOFF_COPY, HANDOFF_REFRESH_SECONDS } from "@/lib/pay/checkout-copy";
import { COUNTDOWN_TICK_MS } from "@/lib/pay/constants";
import type { AccentRole, HandoffSession, StoreLink } from "@/lib/types";
import { HANDOFF_PANEL, HANDOFF_ROOT, handoffVars } from "@/lib/ui/wallet-handoff";
import { cn } from "@/lib/utils/cn";

type WalletHandoffProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
    url: string;
    session: HandoffSession;
    storeLinks: StoreLink[];
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    steps?: readonly string[];
    refreshSeconds?: number;
    onSend?: (phone: string) => void;
    accent?: AccentRole;
};

export function WalletHandoff({
    url,
    session,
    storeLinks,
    eyebrow = HANDOFF_COPY.eyebrow,
    title = HANDOFF_COPY.title,
    subtitle = HANDOFF_COPY.subtitle,
    steps = HANDOFF_COPY.steps,
    refreshSeconds = HANDOFF_REFRESH_SECONDS,
    onSend,
    accent = "primary",
    className,
    style,
    ...rest
}: WalletHandoffProps) {
    const [tick, setTick] = useState(0);
    const period = Math.max(0, Math.round(refreshSeconds));
    const generation = period > 0 ? Math.floor(tick / period) : 0;
    const left = period > 0 ? period - (tick % period) : 0;

    useEffect(() => {
        if (period <= 0) return;
        const id = window.setInterval(() => setTick((value) => value + 1), COUNTDOWN_TICK_MS);
        return () => window.clearInterval(id);
    }, [period]);

    return (
        <section
            data-handoff=""
            className={cn(HANDOFF_ROOT, className)}
            style={{ ...handoffVars(accent), ...style } as CSSProperties}
            {...rest}
        >
            <div className={HANDOFF_PANEL}>
                <WalletHandoffCopy
                    eyebrow={eyebrow}
                    title={title}
                    subtitle={subtitle}
                    steps={steps}
                    storeLinks={storeLinks}
                    onSend={onSend}
                />
                <WalletHandoffVisual url={url} session={session} generation={generation} left={left} period={period} />
            </div>
        </section>
    );
}
