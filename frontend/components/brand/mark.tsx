import {
    MARK_PATHS,
    MARK_VIEWBOX,
    type MarkTone,
    type MarkVariant,
} from "@/lib/brand/constants";
import { cn } from "@/lib/utils/cn";

type MarkProps = {
    variant?: MarkVariant;
    tone?: MarkTone;
    label?: string;
    className?: string;
};

export function Mark({
    variant = "full",
    tone = "duo",
    label,
    className,
}: MarkProps) {
    const paths = MARK_PATHS[variant];
    return (
        <svg
            viewBox={MARK_VIEWBOX}
            fill="currentColor"
            className={cn("size-mark shrink-0", className)}
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            focusable="false"
        >
            {paths.pieces.map((d) => (
                <path key={d} d={d} />
            ))}
            <path
                d={paths.settled}
                className={tone === "duo" ? "fill-accent" : undefined}
            />
        </svg>
    );
}
