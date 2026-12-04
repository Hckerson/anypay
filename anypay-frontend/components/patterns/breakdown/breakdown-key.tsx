import { ChartPanelKey } from "@/components/patterns/chart-panel";

interface BreakdownKeyProps {
    className?: string;
    color: string;
}

function BreakdownKey({ className, color }: BreakdownKeyProps) {
    return <ChartPanelKey className={className} color={color} />;
}

export { BreakdownKey };
export type { BreakdownKeyProps };
