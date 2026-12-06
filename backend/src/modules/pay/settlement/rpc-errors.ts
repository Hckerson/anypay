import { type ConnectionConfig, SendTransactionError } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    BLOCKHASH_NOT_FOUND,
    INSUFFICIENT_FUNDS_ERROR_KINDS,
    INSUFFICIENT_FUNDS_TEXT,
    RPC_RATE_LIMITED_MESSAGE,
    RPC_TIMEOUT_MS,
} from '../../../common/enums/solana';

/**
 * The one test for "the payer cannot fund this", shared by broadcast errors (mapRpcError)
 * and simulation results. `errKind` is a TransactionError's kind (its string, or its only
 * key); `text` is any message or log lines.
 */
export const isInsufficientFunds = ({
    errKind,
    text,
}: {
    errKind?: string;
    text: string | readonly string[];
}): boolean =>
    (errKind !== undefined &&
        INSUFFICIENT_FUNDS_ERROR_KINDS.includes(errKind)) ||
    (typeof text === 'string' ? [text] : text).some((line) =>
        INSUFFICIENT_FUNDS_TEXT.test(line),
    );

/**
 * One mapping from any RPC failure to a user-safe PayError, shared by every network's
 * connection. Nothing from the raw error (which may quote the keyed URL) is carried over.
 */
export const mapRpcError = (error: unknown): PayError => {
    if (error instanceof PayError) return error;
    if (error instanceof SendTransactionError) {
        const text = [error.message, ...(error.logs ?? [])].join('\n');
        if (text.includes(BLOCKHASH_NOT_FOUND)) {
            return new PayError(PayErrorCode.QUOTE_EXPIRED);
        }
        if (isInsufficientFunds({ text })) {
            return new PayError(PayErrorCode.INSUFFICIENT_BALANCE);
        }
        return new PayError(PayErrorCode.SIMULATION_FAILED);
    }
    if (
        error instanceof Error &&
        RPC_RATE_LIMITED_MESSAGE.test(error.message)
    ) {
        return new PayError(PayErrorCode.RATE_LIMITED);
    }
    // Network failures, timeouts (AbortSignal) and RPC server errors.
    return new PayError(PayErrorCode.RPC_UNAVAILABLE);
};

/** Every RPC request gets a deadline, so a hung node fails fast as RPC_UNAVAILABLE. */
const fetchWithDeadline = (
    input: Parameters<typeof fetch>[0],
    init?: RequestInit,
): Promise<Response> => {
    const deadline = AbortSignal.timeout(RPC_TIMEOUT_MS);
    return fetch(input, {
        ...init,
        signal: init?.signal
            ? AbortSignal.any([init.signal, deadline])
            : deadline,
    });
};

/**
 * The config every keyed Solana Connection is built with. Do not use subscriptions or
 * websocket confirmTransaction without passing a wsEndpoint: web3.js derives the ws URL
 * from the keyed HTTP URL and logs it on socket errors.
 */
export const connectionConfig = (): ConnectionConfig => ({
    commitment: 'confirmed',
    disableRetryOnRateLimit: true,
    fetch: fetchWithDeadline,
});
