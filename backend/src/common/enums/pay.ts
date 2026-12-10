import { HttpStatus } from '@nestjs/common';

export enum PayErrorCode {
    VALIDATION = 'VALIDATION',
    NOT_FOUND = 'NOT_FOUND',
    INVOICE_NOT_PAYABLE = 'INVOICE_NOT_PAYABLE',
    QUOTE_EXPIRED = 'QUOTE_EXPIRED',
    PRICE_UNAVAILABLE = 'PRICE_UNAVAILABLE',
    ROUTE_UNAVAILABLE = 'ROUTE_UNAVAILABLE',
    ROUTING_UNAVAILABLE = 'ROUTING_UNAVAILABLE',
    RPC_UNAVAILABLE = 'RPC_UNAVAILABLE',
    RATE_LIMITED = 'RATE_LIMITED',
    INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
    SIMULATION_FAILED = 'SIMULATION_FAILED',
    AMOUNT_TOO_SMALL = 'AMOUNT_TOO_SMALL',
    SPONSOR_UNAVAILABLE = 'SPONSOR_UNAVAILABLE',
}

export const PAY_ERROR_MESSAGES: Record<PayErrorCode, string> = {
    [PayErrorCode.VALIDATION]: 'Some details are missing or invalid',
    [PayErrorCode.NOT_FOUND]: 'Invoice not found',
    [PayErrorCode.INVOICE_NOT_PAYABLE]: 'This invoice can no longer be paid',
    [PayErrorCode.QUOTE_EXPIRED]:
        'Your quote expired. Get a new quote to continue',
    [PayErrorCode.PRICE_UNAVAILABLE]:
        'A price for this token is not available right now',
    [PayErrorCode.ROUTE_UNAVAILABLE]:
        'No swap route is available for this token right now',
    [PayErrorCode.ROUTING_UNAVAILABLE]:
        'The swap service is not responding. Try again shortly',
    [PayErrorCode.RPC_UNAVAILABLE]:
        'The Solana network is not responding. Try again shortly',
    [PayErrorCode.RATE_LIMITED]: 'Too many requests. Try again shortly',
    [PayErrorCode.INSUFFICIENT_BALANCE]:
        'Your wallet does not hold enough of this token to cover the invoice',
    [PayErrorCode.SIMULATION_FAILED]:
        'The network rejected this payment. Nothing was charged. Try again or pick another token.',
    [PayErrorCode.AMOUNT_TOO_SMALL]:
        'This amount is too small to send in SOL to a new wallet. Pay with USDC instead.',
    [PayErrorCode.SPONSOR_UNAVAILABLE]:
        "Network fee cover isn't available right now. Add a little SOL or try again later.",
};

export const PAY_ERROR_STATUS: Record<PayErrorCode, HttpStatus> = {
    [PayErrorCode.VALIDATION]: HttpStatus.UNPROCESSABLE_ENTITY,
    [PayErrorCode.NOT_FOUND]: HttpStatus.NOT_FOUND,
    [PayErrorCode.INVOICE_NOT_PAYABLE]: HttpStatus.CONFLICT,
    [PayErrorCode.QUOTE_EXPIRED]: HttpStatus.GONE,
    [PayErrorCode.PRICE_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
    [PayErrorCode.ROUTE_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
    [PayErrorCode.ROUTING_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
    [PayErrorCode.RPC_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
    [PayErrorCode.RATE_LIMITED]: HttpStatus.TOO_MANY_REQUESTS,
    [PayErrorCode.INSUFFICIENT_BALANCE]: HttpStatus.UNPROCESSABLE_ENTITY,
    [PayErrorCode.SIMULATION_FAILED]: HttpStatus.UNPROCESSABLE_ENTITY,
    [PayErrorCode.AMOUNT_TOO_SMALL]: HttpStatus.UNPROCESSABLE_ENTITY,
    [PayErrorCode.SPONSOR_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
};

/**
 * Broadcast errors meaning the cluster refused the transaction before forwarding it: it can never
 * land. Not QUOTE_EXPIRED: an aged-out blockhash on a resend says nothing about the first send.
 */
export const BROADCAST_REJECTED_CODES: readonly PayErrorCode[] = [
    PayErrorCode.SIMULATION_FAILED,
    PayErrorCode.INSUFFICIENT_BALANCE,
    PayErrorCode.VALIDATION,
];

export const DEFAULT_QUOTE_TTL_MS = 60_000;

export const DEFAULT_SLIPPAGE_BPS = 100;

export const DEFAULT_VERIFY_WINDOW_MS = 120_000;

export const DEFAULT_LIVE_ENABLED = false;

export const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key';

export const INVOICE_NOTE_MAX_LENGTH = 140;

export const CHECKOUT_PATH_PREFIX = '/pay/';

export const RECEIPT_PATH_PREFIX = '/receipt/';
