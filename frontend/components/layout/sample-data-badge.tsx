import { Badge } from "@/components/ui/badge";
import { SAMPLE_DATA_LABEL } from "@/lib/site/constants";
import { samplesOn } from "@/lib/utils/samples";

export function SampleDataBadge() {
    if (!samplesOn()) return null;
    return (
        <Badge variant="warning" className="pointer-events-none fixed bottom-4 left-16 z-(--z-indices-tooltip) shadow-depth-2">
            {SAMPLE_DATA_LABEL}
        </Badge>
    );
}
