export type ConduitPoint = readonly [number, number];

export const CONDUIT = {
    lanes: [10, 30],
    jog: 36,
    radius: 12,
    width: 40,
    nodeRadius: 3.5,
    fade: 28,
} as const;

export const conduitPoints = (
    height: number,
    cuts: readonly number[],
): ConduitPoint[] => {
    const [a, b] = CONDUIT.lanes;
    let x: number = a;
    const points: ConduitPoint[] = [[x, 0]];
    for (const y of cuts) {
        if (y <= CONDUIT.jog || y >= height - CONDUIT.jog) continue;
        const next = x === a ? b : a;
        points.push([x, y - CONDUIT.jog / 2], [next, y + CONDUIT.jog / 2]);
        x = next;
    }
    points.push([x, height]);
    return points;
};

const toward = (
    from: ConduitPoint,
    to: ConduitPoint,
    distance: number,
): ConduitPoint => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const k = Math.min(distance, length / 2) / length;
    return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
};

export const roundedPath = (
    points: readonly ConduitPoint[],
    radius = CONDUIT.radius,
) => {
    let d = `M${points[0][0]} ${points[0][1]}`;
    for (let i = 1; i < points.length - 1; i++) {
        const corner = points[i];
        const [inX, inY] = toward(corner, points[i - 1], radius);
        const [outX, outY] = toward(corner, points[i + 1], radius);
        d += ` L${inX} ${inY} Q${corner[0]} ${corner[1]} ${outX} ${outY}`;
    }
    const last = points[points.length - 1];
    return `${d} L${last[0]} ${last[1]}`;
};

export const lengthAtY = (
    samples: readonly (readonly [number, number])[],
    y: number,
) => {
    let lo = 0;
    let hi = samples.length - 1;
    if (hi < 0) return 0;
    while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (samples[mid][0] <= y) lo = mid;
        else hi = mid - 1;
    }
    return samples[lo][1];
};
