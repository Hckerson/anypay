"use client";

import { motion, type Variants } from "motion/react";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { NdekoStatusOrb } from "@/components/ui/ndeko-status-orb";
import { NEWSLETTER } from "@/lib/site/constants";
import { NDEKO_PANEL_TRANSITION } from "@/lib/ui/ndeko";

type FooterSubscribedProps = { email: string; variants: Variants; onStartOver: () => void };

export function FooterSubscribed({ email, variants, onStartOver }: FooterSubscribedProps) {
    return (
        <motion.div
            key="subscribed"
            role="status"
            variants={variants}
            initial="enter"
            animate="visible"
            exit="exit"
            transition={NDEKO_PANEL_TRANSITION}
            className="flex items-start gap-3"
        >
            <NdekoStatusOrb tone="success" size="sm" />
            <div className="flex min-w-0 flex-col items-start gap-0.5">
                <p className="text-sm font-medium">{NEWSLETTER.subscribed}</p>
                <p className="text-muted-foreground text-sm">
                    {NEWSLETTER.nextUpdate} <span className="text-foreground font-medium break-all">{email}</span>.
                </p>
                <NdekoButton variant="link" size="sm" className="h-auto px-0 py-0.5" onClick={onStartOver}>
                    {NEWSLETTER.another}
                </NdekoButton>
            </div>
        </motion.div>
    );
}
