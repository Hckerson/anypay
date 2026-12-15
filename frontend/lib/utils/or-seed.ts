export const orSeed = async <T>(read: () => Promise<T>, seed: T | null | undefined): Promise<T> => {
    try {
        return await read();
    } catch (error) {
        if (seed) return seed;
        throw error;
    }
};
