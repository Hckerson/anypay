export enum TransferMismatch {
    FAILED_ON_CHAIN = 'FAILED_ON_CHAIN',
    NO_REFERENCE = 'NO_REFERENCE',
    NO_DELTA = 'NO_DELTA',
}

/** Per-payment verifier lock: one active verifier per payment across instances. */
export const VERIFY_LOCK_PREFIX = 'lock:verify:';

export const VERIFY_LOCK_TTL_SECONDS = 30;

/** Budget for one payment's RPC work; below the lock TTL so a slow RPC never outlives the lock. */
export const VERIFY_RPC_TIMEOUT_MS = 10_000;

/** Signatures read per reference when a payment has no recorded signature. */
export const VERIFY_REFERENCE_SCAN_LIMIT = 10;

export const OPERATION_TIMED_OUT = 'Operation timed out';
