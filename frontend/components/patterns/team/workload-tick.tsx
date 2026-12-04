"use client";

export function WorkloadTick({ at }: { at: string }) {
    return (
        <span
            className="bg-foreground ring-background absolute top-1/2 h-[calc(100%+8px)] w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2"
            style={{ left: at }}
        />
    );
}
