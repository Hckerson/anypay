import { IllFrame } from "@/components/illustration/ill-frame";
import { IllStamp } from "@/components/illustration/ill-stamp";
import { IllTick } from "@/components/illustration/ill-tick";
import { IsoSeam } from "@/components/illustration/iso-seam";
import { IsoSheet } from "@/components/illustration/iso-sheet";
import { ILLUSTRATION_TITLES, STAMP_LABEL } from "@/lib/illustration/copy";
import { iso } from "@/lib/illustration/iso";

const BLOCKS = [0, 1, 2] as const;

export function VerifiedSeal({
    stage = false,
    className,
}: {
    stage?: boolean;
    className?: string;
}) {
    const [sx, sy] = iso(10, 18, 5);
    return (
        <IllFrame
            viewBox="0 0 400 260"
            title={ILLUSTRATION_TITLES.verified}
            stage={stage}
            className={className}
        >
            <g transform="translate(140 130)">
                <IsoSheet
                    x={-56}
                    y={-80}
                    w={112}
                    d={160}
                    t={5}
                    rules={[0.2, 0.3, 0.72, 0.82]}
                />
                <IsoSeam
                    from={[-46, 18]}
                    to={[46, 18]}
                    z={5}
                    segments={6}
                    closed
                />
                <IllStamp x={sx + 8} y={sy - 8} label={STAMP_LABEL} s={1.1} />
            </g>
            <g transform="translate(266 92)">
                {BLOCKS.map((index) => {
                    const [bx, by] = iso(index * 44, 0);
                    return (
                        <g key={index} transform={`translate(${bx} ${by})`}>
                            {index > 0 ? (
                                <path
                                    className="ill-line"
                                    d="M-26,-30 L-12,-22"
                                />
                            ) : null}
                            <IsoSheet
                                x={-12}
                                y={-12}
                                w={24}
                                d={24}
                                t={18}
                                accent={index === 2}
                            />
                        </g>
                    );
                })}
                <IllTick x={iso(88, 0)[0] + 4} y={iso(88, 0)[1] - 50} r={10} />
            </g>
            <path className="ill-track" d="M214,152 L250,132" />
        </IllFrame>
    );
}
