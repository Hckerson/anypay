const INTEGER = /^\d+$/;

export const remainingMinor = (targetMinor: string, receivedMinor: string): string => {
    if (!INTEGER.test(targetMinor) || !INTEGER.test(receivedMinor))
        throw new RangeError(`Not a minor-unit amount: ${targetMinor}, ${receivedMinor}`);
    const left = BigInt(targetMinor) - BigInt(receivedMinor);
    return left > BigInt(0) ? left.toString() : "0";
};
