import type { ShieldLevel } from "@/lib/types";

type IllShieldProps = { x: number; y: number; s?: number; level: ShieldLevel };

const MARK: Record<ShieldLevel, string> = {
    ok: "M-3.6,0.2 L-1,2.8 L3.8,-2.6",
    warn: "M0,-3.6 L0,1",
    risk: "M-2.8,-2.8 L2.8,2.8 M2.8,-2.8 L-2.8,2.8",
};

export function IllShield({ x, y, s = 1, level }: IllShieldProps) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path
                className={`ill-${level} ill-${level}-fill`}
                d="M0,-11 L8.5,-7.6 L8.5,0 C8.5,6 4.6,9.6 0,11.4 C-4.6,9.6 -8.5,6 -8.5,0 L-8.5,-7.6 Z"
            />
            <path
                className={`ill-${level}`}
                strokeWidth={1.6}
                d={MARK[level]}
            />
            {level === "warn" ? (
                <circle className="ill-mark-warn" cx={0} cy={4.2} r={1.1} />
            ) : null}
        </g>
    );
}
