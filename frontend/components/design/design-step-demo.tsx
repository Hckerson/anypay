"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SettleSeam } from "@/components/ui/settle-seam";
import { DESIGN_COPY } from "@/lib/design/copy";
import { CHECKOUT_STEPS } from "@/lib/ui/checkout-page";

export function DesignStepDemo() {
    const [step, setStep] = useState(1);
    const copy = DESIGN_COPY.sections.seam;
    return (
        <div className="flex flex-col gap-(--gaps-lg)">
            <div data-demo="checkout-steps" className="relative h-6 w-full max-w-md">
                <SettleSeam data-moment="checkout-steps" segments={CHECKOUT_STEPS} joined={step} className="inset-x-0 top-3" />
            </div>
            <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setStep((value) => Math.min(value + 1, CHECKOUT_STEPS))}>
                    {copy.advance}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setStep(1)}>
                    {copy.reset}
                </Button>
            </div>
        </div>
    );
}
