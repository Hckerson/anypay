import type { StatMetric } from "@/lib/types/stat-group";
import { StatChangeContent } from "./stat-change-content";

interface StatChangeProps {
    className?: string;
    comparison?: string;
    metric: StatMetric;
    showPrevious?: boolean;
    variant?: "sentence" | "short" | "arrow";
}

function StatChange(props: StatChangeProps) {
    return (
        <dd>
            <StatChangeContent {...props} />
        </dd>
    );
}

export { StatChange };
export type { StatChangeProps };
