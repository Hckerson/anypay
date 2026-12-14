import { IllFrame } from "@/components/illustration/ill-frame";
import { IllQr } from "@/components/illustration/ill-qr";
import { IsoSheet } from "@/components/illustration/iso-sheet";
import { ILLUSTRATION_TITLES, SHARE_LABELS } from "@/lib/illustration/copy";
import { FLOOR, iso } from "@/lib/illustration/iso";

const CARDS = [
    { key: "link", x: 262, y: 62, z: 30, label: SHARE_LABELS.link },
    { key: "qr", x: 290, y: 132, z: 18, label: SHARE_LABELS.qr },
    { key: "blink", x: 262, y: 204, z: 6, label: SHARE_LABELS.blink },
] as const;

const W = 64;
const D = 52;

export function ShareFan({
    stage = false,
    className,
}: {
    stage?: boolean;
    className?: string;
}) {
    const bill = { x: 96, y: 138 };
    const [nx, ny] = iso(-26, -30, 5);
    return (
        <IllFrame
            viewBox="0 0 380 270"
            title={ILLUSTRATION_TITLES.share}
            stage={stage}
            className={className}
        >
            {CARDS.map((card) => {
                const [ex, ey] = iso(-W / 2, 0, card.z + 4);
                return (
                    <path
                        key={`t-${card.key}`}
                        className="ill-track"
                        d={`M${bill.x + 40},${bill.y} L${card.x + ex},${card.y + ey}`}
                    />
                );
            })}
            <g transform={`translate(${bill.x} ${bill.y})`}>
                <IsoSheet
                    x={-46}
                    y={-66}
                    w={92}
                    d={132}
                    t={5}
                    rules={[0.48, 0.6, 0.72]}
                />
                <text
                    className="ill-ink-fill"
                    transform={`translate(${nx} ${ny}) ${FLOOR}`}
                    fontSize={18}
                    textAnchor="middle"
                    dominantBaseline="central"
                >
                    ₦
                </text>
            </g>
            {CARDS.map((card) => {
                const [cx, cy] = iso(0, 0, card.z + 4);
                return (
                    <g
                        key={card.key}
                        transform={`translate(${card.x} ${card.y})`}
                    >
                        <IsoSheet
                            x={-W / 2}
                            y={-D / 2}
                            w={W}
                            d={D}
                            t={4}
                            z={card.z}
                            accent={card.key === "qr"}
                        />
                        <g transform={`translate(${cx} ${cy}) ${FLOOR}`}>
                            {card.key === "link" ? (
                                <g className="ill-accent">
                                    <rect
                                        x={-17}
                                        y={-5}
                                        width={18}
                                        height={10}
                                        rx={5}
                                    />
                                    <rect
                                        x={-1}
                                        y={-5}
                                        width={18}
                                        height={10}
                                        rx={5}
                                    />
                                </g>
                            ) : null}
                            {card.key === "qr" ? (
                                <IllQr x={-15} y={-15} s={0.9} />
                            ) : null}
                            {card.key === "blink" ? (
                                <g>
                                    <path
                                        className="ill-line"
                                        d="M-20,-10 L14,-10 M-20,-4 L4,-4"
                                    />
                                    <rect
                                        className="ill-accent-fill"
                                        x={-20}
                                        y={3}
                                        width={40}
                                        height={10}
                                        rx={5}
                                    />
                                </g>
                            ) : null}
                        </g>
                        <text
                            className="ill-label"
                            x={W * 0.75}
                            y={-6 - card.z}
                            fontSize={9}
                        >
                            {card.label}
                        </text>
                    </g>
                );
            })}
        </IllFrame>
    );
}
