const TAU = Math.PI * 2;

export const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export const anticipate = (amount: number) => (t: number) =>
    t * t * ((amount + 1) * t - amount);

export const settle = (damping: number, frequency: number) => {
    const raw = (t: number) =>
        1 - Math.exp(-damping * t) * Math.cos(TAU * frequency * t);
    const closing = 1 - raw(1);
    return (t: number) => raw(t) + closing * smoother(t);
};

export const rebound = (damping: number, frequency: number) => {
    const raw = (t: number) =>
        1 -
        Math.exp(-damping * t) * Math.abs(Math.cos(TAU * frequency * t * 0.5));
    const closing = 1 - raw(1);
    return (t: number) => Math.min(1, raw(t) + closing * smoother(t));
};

const SNAP = 0.001;

export const smoothDamp = (
    current: number,
    target: number,
    velocity: number,
    smoothTime: number,
    delta: number,
) => {
    if (Math.abs(current - target) <= SNAP) return { value: target, velocity };
    const omega = 2 / Math.max(0.0001, smoothTime);
    const x = omega * delta;
    const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = current - target;
    const temp = (velocity + omega * change) * delta;
    const value = target + (change + temp) * decay;
    if (target - current > 0 === value > target)
        return { value: target, velocity: 0 };
    return { value, velocity: (velocity - omega * temp) * decay };
};
