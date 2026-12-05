export enum TransferMismatch {
    FAILED_ON_CHAIN = 'FAILED_ON_CHAIN',
    NO_REFERENCE = 'NO_REFERENCE',
    NO_DELTA = 'NO_DELTA',
}

/** Per-payment verifier lock: one active verifier per payment across instances. */
export const VERIFY_LOCK_PREFIX = 'lock:verify:';

export const VERIFY_LOCK_TTL_SECONDS = 30;
