import { OPERATION_TIMED_OUT } from '../common/enums/verification';

/** Rejects with a TimeoutError once `ms` passes; the losing promise is left to settle unobserved. */
export const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> => {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(
            () => reject(new DOMException(OPERATION_TIMED_OUT, 'TimeoutError')),
            ms,
        );
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};
