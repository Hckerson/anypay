export const requestedMints = (
    mints: readonly string[],
    limit: number,
    manual: ReadonlySet<string>,
): string[] => mints.filter((mint, index) => index < limit || manual.has(mint));

export const runnableMints = (
    requested: readonly string[],
    settled: (mint: string) => boolean,
    concurrency: number,
): Set<string> =>
    new Set(requested.filter((mint) => !settled(mint)).slice(0, concurrency));
