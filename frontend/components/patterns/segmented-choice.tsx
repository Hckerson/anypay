"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { motion } from "motion/react";
import { useId } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import type { ChoiceOption } from "@/lib/types/settings";
import { SEGMENTED, SEGMENTED_ITEM, SEGMENTED_THUMB, thumbTravelOf } from "@/lib/ui/settings";

type SegmentedChoiceProps<Value extends string> = {
    options: readonly ChoiceOption<Value>[];
    value: Value;
    labelledBy?: string;
    describedBy?: string;
    disabled?: boolean;
    onValueChange: (value: Value) => void;
};

export function SegmentedChoice<Value extends string>({ options, value, labelledBy, describedBy, disabled, onValueChange }: SegmentedChoiceProps<Value>) {
    const travel = thumbTravelOf(usePrefersReducedMotion());
    const thumbId = useId();

    function changeValue(nextValue: unknown) {
        const option = options.find((candidate) => candidate.value === nextValue);
        if (option) onValueChange(option.value);
    }

    return (
        <RadioGroupPrimitive value={value} onValueChange={changeValue} disabled={disabled} aria-labelledby={labelledBy} aria-describedby={describedBy} className={SEGMENTED}>
            {options.map((option) => (
                <RadioPrimitive.Root key={option.value} value={option.value} className={SEGMENTED_ITEM}>
                    {option.value === value && <motion.span aria-hidden="true" layoutId={thumbId} transition={travel} className={SEGMENTED_THUMB} />}
                    <span className="relative">{option.label}</span>
                </RadioPrimitive.Root>
            ))}
        </RadioGroupPrimitive>
    );
}
