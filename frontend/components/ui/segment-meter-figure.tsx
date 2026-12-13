"use client";

import { useMotionValueEvent, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { SEGMENT_METER_COUNT } from "@/lib/ui/segment-meter";

type SegmentMeterFigureProps = {
    value: number;
    format: (value: number) => string;
    still: boolean;
};

export function SegmentMeterFigure({ value, format, still }: SegmentMeterFigureProps) {
    const node = useRef<HTMLSpanElement>(null);
    const spring = useSpring(value, SEGMENT_METER_COUNT);

    useEffect(() => {
        if (still) spring.jump(value);
        else spring.set(value);
    }, [value, still, spring]);

    useMotionValueEvent(spring, "change", (latest) => {
        if (node.current) node.current.textContent = format(Math.round(latest));
    });

    return (
<span ref={node}>{format(value)}</span>
    );
}
