export const splitTotal = (total: number, shares: number[]) => {
    const sum = shares.reduce((acc, share) => acc + share, 0);
    const parts = shares.map((share) => Math.round((total * share) / sum));
    parts[parts.length - 1] =
        total - parts.slice(0, -1).reduce((acc, part) => acc + part, 0);
    return parts;
};
