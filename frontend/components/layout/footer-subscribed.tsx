"use client";

import { motion, type Variants } from "motion/react";
import { useEffect, useRef } from "react";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { NdekoStatusOrb } from "@/components/ui/ndeko-status-orb";
import { NEWSLETTER } from "@/lib/site/constants";
import { NDEKO_PANEL_TRANSITION } from "@/lib/ui/ndeko";

type FooterSubscribedProps = { email: string; variants: Variants; onStartOver: () => void };

export function FooterSubscribed({ email, variants, onStartOver }: FooterSubscribedProps) {
    const startOverRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        startOverRef.current?.focus();
    }, []);

    return (
        <motion.div key="subscribed" variants={variants} initial="enter" animate="visible" exit="exit" transition={NDEKO_PANEL_TRANSITION} className="flex items-start gap-3">
            <NdekoStatusOrb tone="success" size="sm" />
            <div className="flex min-w-0 flex-col items-start gap-(--gaps-xs)">
                <p className="text-sm font-medium">{NEWSLETTER.subscribed}</p>
                <p className="text-muted-foreground text-sm">
                    {NEWSLETTER.nextUpdate.lead} <span className="text-foreground font-medium break-all">{email}</span>
                    {NEWSLETTER.nextUpdate.end}
                </p>
                <NdekoButton ref={startOverRef} variant="link" size="sm" className="h-auto px-0 py-1" onClick={onStartOver}>
                    {NEWSLETTER.another}
                </NdekoButton>
            </div>
        </motion.div>
    );
}
