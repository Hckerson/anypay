import {
    IconArrowDown,
    IconArrowUp,
    IconMinus,
    IconTrendingDown,
    IconTrendingUp,
} from "@tabler/icons-react";
import type { TrendDirection } from "@/lib/types/trend";

interface TrendIconProps {
    className?: string;
    direction: TrendDirection;
    kind: "arrow" | "trend";
}

function TrendIcon({ className, direction, kind }: TrendIconProps) {
    if (direction === "neutral") return <IconMinus className={className} />;
    if (kind === "arrow") {
        return direction === "up" ? (
            <IconArrowUp className={className} />
        ) : (
            <IconArrowDown className={className} />
        );
    }
    return direction === "up" ? (
        <IconTrendingUp className={className} />
    ) : (
        <IconTrendingDown className={className} />
    );
}

export { TrendIcon };
export type { TrendIconProps };
