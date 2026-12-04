export const visitorsAt = (offset: number, hourly: boolean) => {
    if (hourly) {
        const hour = 23 - offset;
        const curve =
            Math.exp(-((hour - 11) ** 2) / 12) +
            0.7 * Math.exp(-((hour - 20) ** 2) / 8);
        return 12 + 180 * curve;
    }
    const weekend = (offset + 2) % 7 < 2 ? 0.72 : 1;
    const trend = 2_600 - offset * 2.4;
    const wave = Math.sin(offset / 2.7) * 190 + Math.sin(offset / 9) * 140;
    return (trend + wave) * weekend;
};
