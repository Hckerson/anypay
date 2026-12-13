import { KitSection } from "@/components/features/kit-section";
import { KitSpecimen } from "@/components/features/kit-specimen";
import { KitOverlayPopups } from "@/components/sections/kit-overlay-popups";
import { SegmentMeter } from "@/components/ui/segment-meter";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatusTag } from "@/components/ui/status-tag";
import { KIT_METER, KIT_OVERLAY, KIT_STATUS_KEYS, KIT_STATUS_STATES } from "@/lib/data/kit";
import { KIT_SECTIONS, KIT_SPECIMENS } from "@/lib/kit/constants";

export function KitOverlay() {
    const { statusTag, skeleton, spinner, meter, separator } = KIT_SPECIMENS;
    return (
        <KitSection title={KIT_SECTIONS.overlay}>
            <KitOverlayPopups />
            <KitSpecimen name={statusTag.name} source={statusTag.source}>
                {KIT_STATUS_KEYS.map((key) => (
                    <StatusTag key={key} state={key} states={KIT_STATUS_STATES} />
                ))}
            </KitSpecimen>
            <KitSpecimen name={skeleton.name} source={skeleton.source} className="flex-col items-stretch gap-(--gaps-sm)">
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-control-md" />
                <Skeleton className="h-20" />
            </KitSpecimen>
            <KitSpecimen name={spinner.name} source={spinner.source}>
                <Spinner size="xs" />
                <Spinner size="sm" />
                <Spinner />
                <Spinner size="lg" />
            </KitSpecimen>
            <KitSpecimen name={meter.name} source={meter.source} className="block">
                <SegmentMeter label={KIT_OVERLAY.meterLabel} value={KIT_METER.value} max={KIT_METER.max} unit={KIT_METER.unit} />
            </KitSpecimen>
            <KitSpecimen name={separator.name} source={separator.source} className="flex-col items-stretch">
                <Separator />
                <div className="flex h-6 items-center gap-(--gaps-md) text-sm text-text-secondary">
                    <span>{KIT_STATUS_STATES.paid.label}</span>
                    <Separator orientation="vertical" />
                    <span>{KIT_STATUS_STATES.waiting.label}</span>
                </div>
            </KitSpecimen>
        </KitSection>
    );
}
