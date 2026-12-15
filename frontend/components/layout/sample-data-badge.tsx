import { Badge } from "@/components/ui/badge";
import { SAMPLE_DATA_LABEL } from "@/lib/site/constants";
import { samplesOn } from "@/lib/utils/samples";

export function SampleDataBadge() {
    if (!samplesOn()) return null;
    return (
        <aside aria-label={SAMPLE_DATA_LABEL} className="pointer-events-none fixed bottom-4 left-16 z-(--z-indices-tooltip)">
            <Badge variant="warning" className="shadow-depth-2">
                {SAMPLE_DATA_LABEL}
            </Badge>
        </aside>
    );
}
