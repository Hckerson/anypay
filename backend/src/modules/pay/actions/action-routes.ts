import { createActionHeaders } from '@solana/actions';
import type { Response } from 'express';
import { PayErrorCode } from '../../../common/enums/pay';
import { THROTTLE_TTL_MS } from '../../../common/enums/cache';
import {
    ACTION_CHAIN,
    ACTION_POST_THROTTLE_LIMIT,
    ACTION_VERSION,
} from '../../../common/enums/actions';
import type { ActionResult } from './actions.service';

/** What reading an invoice can fail with. */
export const READ_ERRORS = [PayErrorCode.NOT_FOUND, PayErrorCode.VALIDATION];

/** What quoting a wallet transaction can fail with (the shared quote engine, plus the cap). */
export const QUOTE_ERRORS = [
    ...READ_ERRORS,
    PayErrorCode.INVOICE_NOT_PAYABLE,
    PayErrorCode.PRICE_UNAVAILABLE,
    PayErrorCode.ROUTE_UNAVAILABLE,
    PayErrorCode.ROUTING_UNAVAILABLE,
    PayErrorCode.RPC_UNAVAILABLE,
    PayErrorCode.RATE_LIMITED,
    PayErrorCode.INSUFFICIENT_BALANCE,
    PayErrorCode.AMOUNT_TOO_SMALL,
];

/** Each POST can quote and book a payment row, so it gets a tighter per-IP limit. */
export const POST_THROTTLE = {
    default: { ttl: THROTTLE_TTL_MS, limit: ACTION_POST_THROTTLE_LIMIT },
};

/** Sets the Actions spec version and chain headers, then hands back the body. */
export const send = <T>(
    res: Response,
    { body, network }: ActionResult<T>,
): T => {
    res.set(
        createActionHeaders({
            chainId: ACTION_CHAIN[network],
            actionVersion: ACTION_VERSION,
        }),
    );
    return body;
};
