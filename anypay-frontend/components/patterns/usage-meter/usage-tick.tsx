export interface UsageTickProps {
    at: string;
}

export function UsageTick({ at }: UsageTickProps) {
    return (
        <span
            className="bg-foreground ring-background absolute top-1/2 h-[calc(100%+8px)] w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2"
            style={{ left: at }}
        />
    );
}
