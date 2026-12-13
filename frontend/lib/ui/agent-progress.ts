import type { TargetAndTransition, Transition } from "motion/react";

export const AGENT_GRID_CELLS = [
    { id: "top-left", delay: 0 },
    { id: "top-center", delay: 0.14 },
    { id: "top-right", delay: 0.28 },
    { id: "middle-left", delay: 0.42 },
    { id: "middle-center", delay: 0.56 },
    { id: "middle-right", delay: 0.7 },
    { id: "bottom-left", delay: 0.84 },
    { id: "bottom-center", delay: 0.98 },
    { id: "bottom-right", delay: 1.12 },
] as const;

export const AGENT_PULSE: Transition = { duration: 1.55, ease: [0.77, 0, 0.175, 1], repeat: Infinity };

export const AGENT_PULSE_FRAMES: TargetAndTransition = { opacity: [0.28, 1, 0.28], scale: [0.72, 1, 0.72] };

export const AGENT_REST: TargetAndTransition = { opacity: 0.8, scale: 1 };

export const AGENT_TICK_MS = 100;


export const AGENT_ROOT = "inline-flex items-center gap-3 font-mono text-sm text-muted-foreground";

export const AGENT_GRID = "grid size-5 shrink-0 grid-cols-3 gap-0.5";

export const AGENT_CELL = "rounded-[1px] bg-current";

export const AGENT_VERB = "font-body font-medium";

export const AGENT_TIMER = "tabular-nums text-muted-foreground";

export const AGENT_COUNT = "font-body tabular-nums text-muted-foreground";
