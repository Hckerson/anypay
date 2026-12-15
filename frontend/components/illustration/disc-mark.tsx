import { FLOOR } from "@/lib/illustration/iso";
import { discMark, markPath } from "@/lib/illustration/marks";

export function DiscMark({
    x,
    y,
    r,
    index,
}: {
    x: number;
    y: number;
    r: number;
    index: number;
}) {
    const mark = discMark(index);
    const s = r * 0.42;
    return (
        <g transform={`translate(${x} ${y}) ${FLOOR}`} data-mark={mark}>
            {mark === "dot" ? (
                <circle className="ill-mark-fill" r={s * 0.62} />
            ) : null}
            {mark === "ring" ? (
                <circle className="ill-mark" r={s * 0.78} />
            ) : null}
            {mark !== "dot" && mark !== "ring" ? (
                <path className="ill-mark" d={markPath(mark, s)} />
            ) : null}
        </g>
    );
}
