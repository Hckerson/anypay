"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { panelVariantsOf, SETTINGS_PANEL } from "@/lib/ui/settings";

type SettingsPanelProps = { value: string; animatesIn: boolean; children: ReactNode };

export function SettingsPanel({ value, animatesIn, children }: SettingsPanelProps) {
    const variants = panelVariantsOf(usePrefersReducedMotion());

    return (
        <TabsPrimitive.Panel value={value} className={SETTINGS_PANEL}>
            <motion.div variants={variants} initial={animatesIn ? "enter" : false} animate="visible" className="flex flex-col gap-8">
                {children}
            </motion.div>
        </TabsPrimitive.Panel>
    );
}
