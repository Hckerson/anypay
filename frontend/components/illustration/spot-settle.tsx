import { IllFrame } from "@/components/illustration/ill-frame";
import { IllTick } from "@/components/illustration/ill-tick";
import { IsoDisc } from "@/components/illustration/iso-disc";
import { IsoSeam } from "@/components/illustration/iso-seam";
import { IsoSheet } from "@/components/illustration/iso-sheet";
import { ILLUSTRATION_TITLES } from "@/lib/illustration/copy";

export function SpotSettle({
    stage = false,
    className,
}: {
    stage?: boolean;
    className?: string;
}) {
    return (
        <IllFrame
            viewBox="0 0 200 140"
            title={ILLUSTRATION_TITLES.spotSettle}
            stage={stage}
            className={className}
        >
            <g transform="translate(88 66)">
                <IsoSheet x={-44} y={-44} w={88} d={88} t={4} rules={[0.74]} />
                <IsoSeam
                    from={[-34, 22]}
                    to={[34, 22]}
                    z={4}
                    segments={4}
                    closed
                />
                <g transform="translate(14 -16)">
                    <IsoDisc r={13} z={4} accent />
                </g>
            </g>
            <IllTick x={160} y={92} r={11} />
        </IllFrame>
    );
}
