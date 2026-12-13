"use client";

import { LayoutGroup } from "motion/react";
import { useState } from "react";
import { NdekoWordRollFrame } from "@/components/ui/ndeko-word-roll-frame";
import { NdekoWordRollSlot } from "@/components/ui/ndeko-word-roll-slot";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { haveSameKeys, itemsOf, planSlots, rollSlideOf, rollVariantsOf, trendOf, type WordRollDirection, type WordRollWord } from "@/lib/ui/ndeko-word-roll";
import { cn } from "@/lib/utils/cn";

type WordRollContent = { text: string; words?: never } | { words: readonly WordRollWord[]; text?: never };

type NdekoWordRollProps = WordRollContent & {
    labels?: readonly string[];
    direction?: WordRollDirection;
    value?: number;
    accessibleText?: string;
    className?: string;
};

export function NdekoWordRoll({ text, words, labels, direction, value, accessibleText, className }: NdekoWordRollProps) {
    const shouldReduceMotion = usePrefersReducedMotion();
    const items = itemsOf(text, words);
    const keys = items.map((item) => item.key);
    const [initialSlotCount] = useState(keys.length);
    const [slotCount, setSlotCount] = useState(keys.length);
    const [currentKeys, setCurrentKeys] = useState<readonly string[]>(keys);
    const [previousKeys, setPreviousKeys] = useState<readonly string[]>(keys);
    const [previousValue, setPreviousValue] = useState(value);
    const [trend, setTrend] = useState<WordRollDirection>("up");

    if (!haveSameKeys(keys, currentKeys)) {
        setPreviousKeys(currentKeys);
        setCurrentKeys(keys);
    }
    if (keys.length > slotCount) setSlotCount(keys.length);
    if (!Object.is(value, previousValue)) {
        setTrend(trendOf(previousValue, value, trend));
        setPreviousValue(value);
    }

    const plans = planSlots(previousKeys, items, Math.max(slotCount, keys.length));
    const variants = rollVariantsOf(shouldReduceMotion);
    const slide = rollSlideOf(shouldReduceMotion);
    const layoutKey = keys.join("\n");

    return (
        <span className={cn("inline-flex items-baseline whitespace-nowrap", className)}>
            <span className="sr-only">{accessibleText ?? items.map((item) => item.text).join(" ")}</span>
            <NdekoWordRollFrame labels={labels}>
                <LayoutGroup inherit={false}>
                    {plans.map((plan) => (
                        <NdekoWordRollSlot key={plan.index} plan={plan} direction={direction ?? trend} variants={variants} slide={slide} initialSlotCount={initialSlotCount} layoutKey={layoutKey} />
                    ))}
                </LayoutGroup>
            </NdekoWordRollFrame>
        </span>
    );
}
