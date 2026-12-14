"use client";

import { useState, type CSSProperties, type HTMLAttributes } from "react";
import { StepperHead } from "@/components/features/stepper-head";
import { STEPPER_COPY } from "@/lib/pay/checkout-copy";
import type { StepperLabels, StepperStep } from "@/lib/types";
import { STEPPER_ACTIONS, STEPPER_BUTTON, STEPPER_PANEL } from "@/lib/ui/stepper";
import { cn } from "@/lib/utils/cn";

type StepperProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    steps: StepperStep[];
    labels?: Partial<StepperLabels>;
    initialStep?: number;
    step?: number;
    finished?: boolean;
    onStepChange?: (index: number) => void;
    onFinish?: () => void;
    allowClickNavigation?: boolean;
    controls?: boolean;
};

export function Stepper({
    steps,
    labels,
    initialStep = 0,
    step: controlledStep,
    finished: controlledFinished,
    onStepChange,
    onFinish,
    allowClickNavigation = true,
    controls = true,
    className,
    style,
    ...rest
}: StepperProps) {
    const total = steps.length;
    const last = Math.max(0, total - 1);
    const clamp = (to: number) => Math.min(Math.max(0, Math.round(to) || 0), last);
    const [current, setCurrent] = useState(() => clamp(controlledStep ?? initialStep));
    const [followed, setFollowed] = useState(controlledStep);
    const [dir, setDir] = useState(0);
    const [ownFinished, setFinished] = useState(false);
    const text = { ...STEPPER_COPY, ...labels };
    const index = Math.min(current, last);
    const step = steps[index];
    const isLast = index === last;
    const finished = controlledFinished ?? ownFinished;

    if (controlledStep !== undefined && controlledStep !== followed) {
        setFollowed(controlledStep);
        const target = clamp(controlledStep);
        if (target !== index) {
            setDir(target > index ? 1 : -1);
            setCurrent(target);
        }
    }

    const go = (to: number) => {
        const target = clamp(to);
        setFinished(false);
        if (target === index) return;
        setDir(target > index ? 1 : -1);
        setCurrent(target);
        onStepChange?.(target);
    };

    const next = () => {
        if (isLast) {
            setFinished(true);
            onFinish?.();
            return;
        }
        go(index + 1);
    };

    const vars = {
        "--stp-n": Math.max(1, total),
        "--stp-fill": finished ? 1 : last > 0 ? index / last : 0,
        ...style,
    } as CSSProperties;

    if (!step) return null;

    return (
        <div className={cn("text-text flex w-full flex-col gap-3", className)} style={vars} {...rest}>
            <StepperHead
                steps={steps}
                index={index}
                finished={finished}
                allowClickNavigation={allowClickNavigation}
                goTo={text.goTo}
                onGo={go}
            />
            <div className="relative overflow-hidden p-0.5" aria-live="polite">
                <div className={STEPPER_PANEL} key={step.id} data-dir={dir}>
                    {step.content}
                </div>
            </div>
            {controls ? (
                <div className={STEPPER_ACTIONS}>
                    <button
                        type="button"
                        className={STEPPER_BUTTON}
                        disabled={index === 0 && !finished}
                        onClick={() => go(finished ? index : index - 1)}
                    >
                        {text.back}
                    </button>
                    <button type="button" className={STEPPER_BUTTON} data-primary="true" disabled={finished} onClick={next}>
                        {isLast ? text.finish : text.next}
                    </button>
                </div>
            ) : null}
        </div>
    );
}
