let offsetMs = 0;

export const recordServerTime = (
    timestamp: unknown,
    sentAt: number,
    receivedAt: number,
) => {
    if (typeof timestamp !== "string") return;
    const at = Date.parse(timestamp);
    if (Number.isNaN(at)) return;
    offsetMs = at - (sentAt + receivedAt) / 2;
};

export const serverNow = (local: number = Date.now()) => local + offsetMs;

export const resetServerClock = () => {
    offsetMs = 0;
};
