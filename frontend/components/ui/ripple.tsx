"use client";

import { type HTMLAttributes, useEffect, useRef } from "react";
import { type Press, type PressOptions, RIPPLE, startPress } from "@/lib/ui/ripple";

export type RippleProps = HTMLAttributes<HTMLSpanElement> & {
    color?: string;
    duration?: number;
    opacity?: number;
    hoverOpacity?: number;
    hoverDuration?: number;
    minimumPressDuration?: number;
    disabled?: boolean;
};

const PRESS_KEYS = new Set(["Enter", " "]);

export function Ripple({
    color = RIPPLE.color,
    duration = RIPPLE.growMs,
    opacity = RIPPLE.opacity,
    hoverOpacity = RIPPLE.hoverOpacity,
    hoverDuration = RIPPLE.hoverMs,
    minimumPressDuration = RIPPLE.minimumPressMs,
    disabled = false,
    style,
    ...props
}: RippleProps) {
    const containerRef = useRef<HTMLSpanElement>(null);
    const hoverRef = useRef<HTMLSpanElement>(null);
    const optionsRef = useRef<PressOptions & { hoverOpacity: number }>({ color, duration, opacity, minimumPressDuration, hoverOpacity });
    useEffect(() => {
        optionsRef.current = { color, duration, opacity, minimumPressDuration, hoverOpacity };
    });

    useEffect(() => {
        const container = containerRef.current;
        const hover = hoverRef.current;
        const parent = container?.parentElement;
        if (!container || !parent || disabled || typeof container.animate !== "function") return;
        if (getComputedStyle(parent).position === "static") parent.style.position = "relative";
        const presses = new Set<Press>();
        let current: Press | null = null;
        const isDisabled = () =>
            (parent as HTMLButtonElement).disabled ||
            parent.getAttribute("aria-disabled") === "true" ||
            parent.hasAttribute("data-disabled");
        const setHover = (on: boolean) => {
            if (hover) hover.style.opacity = on ? `${optionsRef.current.hoverOpacity}` : "0";
        };
        const endPress = () => {
            current?.release();
            current = null;
        };
        const begin = (x?: number, y?: number) => {
            endPress();
            const press = startPress(container, x, y, optionsRef.current, () => presses.delete(press as Press));
            if (press) {
                presses.add(press);
                current = press;
            }
        };
        const onEnter = (event: PointerEvent) => {
            if (event.pointerType !== "touch" && !isDisabled()) setHover(true);
        };
        const onLeave = () => {
            setHover(false);
            endPress();
        };
        const onDown = (event: PointerEvent) => {
            if (event.isPrimary && event.button === 0 && !isDisabled()) begin(event.clientX, event.clientY);
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (!event.repeat && !isDisabled() && PRESS_KEYS.has(event.key)) begin();
        };
        const onKeyUp = (event: KeyboardEvent) => {
            if (PRESS_KEYS.has(event.key)) endPress();
        };
        const listeners: [string, EventListener][] = [
            ["pointerenter", onEnter as EventListener],
            ["pointerleave", onLeave],
            ["pointerdown", onDown as EventListener],
            ["pointerup", endPress],
            ["pointercancel", endPress],
            ["keydown", onKeyDown as EventListener],
            ["keyup", onKeyUp as EventListener],
            ["blur", endPress],
        ];
        for (const [type, listener] of listeners) parent.addEventListener(type, listener);
        return () => {
            for (const [type, listener] of listeners) parent.removeEventListener(type, listener);
            for (const press of presses) press.cancel();
            setHover(false);
        };
    }, [disabled]);

    return (
        <span
            aria-hidden="true"
            data-slot="ripple"
            ref={containerRef}
            style={{ borderRadius: "inherit", inset: 0, overflow: "hidden", pointerEvents: "none", position: "absolute", ...style }}
            {...props}
        >
            <span
                data-slot="ripple-hover"
                ref={hoverRef}
                style={{
                    backgroundColor: color,
                    inset: 0,
                    opacity: 0,
                    position: "absolute",
                    transition: hoverDuration > 0 ? `opacity ${hoverDuration}ms` : "none",
                }}
            />
        </span>
    );
}

export default Ripple;
