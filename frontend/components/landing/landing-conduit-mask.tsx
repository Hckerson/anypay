import { CONDUIT } from "@/lib/landing/conduit";

type LandingConduitMaskProps = {
    id: string;
    height: number;
    stages: readonly (readonly [number, number])[];
};

export function LandingConduitMask({
    id,
    height,
    stages,
}: LandingConduitMaskProps) {
    const soften = `${id}-soften`;
    const box = {
        x: -CONDUIT.width,
        width: CONDUIT.width * 3,
        height: height || 1,
    };
    return (
        <defs>
            <filter id={soften} x="-50%" y="-10%" width="200%" height="120%">
                <feGaussianBlur stdDeviation={CONDUIT.fade} />
            </filter>
            <mask id={id} maskUnits="userSpaceOnUse" y={0} {...box}>
                <rect data-mask-show="" {...box} />
                <g filter={`url(#${soften})`}>
                    {stages.map(([from, to]) => (
                        <rect
                            key={from}
                            data-mask-dim=""
                            x={box.x}
                            width={box.width}
                            y={from + CONDUIT.fade}
                            height={Math.max(0, to - from - CONDUIT.fade * 2)}
                        />
                    ))}
                </g>
            </mask>
        </defs>
    );
}
