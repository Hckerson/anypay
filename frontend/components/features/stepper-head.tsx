import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { StepperLabels, StepperStep } from "@/lib/types";
import { STEPPER_DOT, STEPPER_FILL, STEPPER_ITEM, STEPPER_LINE, STEPPER_TITLE } from "@/lib/ui/stepper";

const CHECK_STROKE = 3.5;

type StepperHeadProps = {
    steps: StepperStep[];
    index: number;
    finished: boolean;
    allowClickNavigation: boolean;
    goTo: StepperLabels["goTo"];
    onGo: (index: number) => void;
};

export function StepperHead({ steps, index, finished, allowClickNavigation, goTo, onGo }: StepperHeadProps) {
    const last = steps.length - 1;
    return (
        <div className="relative">
            <div className={STEPPER_LINE} aria-hidden="true">
                <i className={STEPPER_FILL} />
            </div>
            <ol className="relative m-0 flex list-none p-0">
                {steps.map((step, i) => {
                    const done = finished || i < index;
                    const state = done ? "done" : i === index ? "current" : "todo";
                    const marker = done ? <HugeiconsIcon icon={Tick02Icon} strokeWidth={CHECK_STROKE} className="size-3.5" aria-hidden /> : i + 1;
                    const clickable = allowClickNavigation && done && !(finished && i === last);
                    return (
                        <li className={STEPPER_ITEM} key={step.id} data-state={state} aria-current={i === index && !finished ? "step" : undefined}>
                            {clickable ? (
                                <button type="button" className={STEPPER_DOT} aria-label={goTo(i + 1, step.title)} onClick={() => onGo(i)}>
                                    {marker}
                                </button>
                            ) : (
                                <span className={STEPPER_DOT}>{marker}</span>
                            )}
                            <span className={STEPPER_TITLE}>{step.title}</span>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
