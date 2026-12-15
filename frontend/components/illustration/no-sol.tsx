import { IllFrame } from "@/components/illustration/ill-frame";
import { IsoDisc } from "@/components/illustration/iso-disc";
import { IsoSheet } from "@/components/illustration/iso-sheet";
import { ILLUSTRATION_TITLES, NO_SOL_LABELS } from "@/lib/illustration/copy";
import { iso, poly } from "@/lib/illustration/iso";

const arrow = (x: number, y: number, angle: number) => (
    <path
        className="ill-accent"
        transform={`translate(${x} ${y}) rotate(${angle})`}
        d="M-5,-4 L0,0 L-5,4"
    />
);

export function NoSol({
    stage = false,
    className,
}: {
    stage?: boolean;
    className?: string;
}) {
    const frame = [iso(-120, -70), iso(120, -70), iso(120, 70), iso(-120, 70)];
    const buyer = iso(-80, 20, 4);
    const merchant = iso(80, 20, 4);
    const relay = iso(0, -40, 22);
    const [fx, fy] = [relay[0] + 64, relay[1] - 56];
    return (
        <IllFrame
            viewBox="0 0 400 270"
            title={ILLUSTRATION_TITLES.noSol}
            stage={stage}
            className={className}
        >
            <g transform="translate(196 150)">
                <polygon className="ill-track" points={poly(frame)} />
                <text
                    className="ill-label"
                    x={frame[2][0] - 34}
                    y={frame[2][1] + 18}
                    fontSize={9}
                >
                    {NO_SOL_LABELS.one}
                </text>
                <path
                    className="ill-accent"
                    d={`M${buyer[0] + 18},${buyer[1]} L${merchant[0] - 26},${merchant[1]}`}
                />
                {arrow(merchant[0] - 26, merchant[1], 0)}
                <path
                    className="ill-line"
                    strokeDasharray="3 4"
                    d={`M${buyer[0]},${buyer[1] - 14} C${buyer[0]},${relay[1] - 10} ${relay[0] - 40},${relay[1]} ${relay[0] - 22},${relay[1]}`}
                />
                {arrow(relay[0] - 22, relay[1], 0)}
                <text
                    className="ill-label"
                    x={buyer[0] - 44}
                    y={relay[1] - 22}
                    fontSize={9}
                >
                    {NO_SOL_LABELS.repay}
                </text>
                <path
                    className="ill-accent"
                    d={`M${relay[0] + 14},${relay[1] - 14} L${fx - 10},${fy + 8}`}
                />
                {arrow(fx - 10, fy + 8, -38)}
                <g transform={`translate(${fx + 6} ${fy - 2})`}>
                    <IsoSheet x={-12} y={-12} w={24} d={24} t={16} />
                </g>
                <text className="ill-label" x={fx + 30} y={fy - 4} fontSize={9}>
                    {NO_SOL_LABELS.fee}
                </text>
                <g transform={`translate(${relay[0]} ${relay[1] + 22})`}>
                    <IsoSheet x={-16} y={-16} w={32} d={32} t={22} accent />
                </g>
                <g transform={`translate(${buyer[0]} ${buyer[1] - 4})`}>
                    <IsoDisc r={16} z={4} glyph="K" />
                </g>
                <g transform={`translate(${merchant[0]} ${merchant[1] - 4})`}>
                    <IsoDisc r={18} z={4} accent />
                </g>
            </g>
        </IllFrame>
    );
}
