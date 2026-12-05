import { HttpException } from '@nestjs/common';
import {
    PAY_ERROR_MESSAGES,
    PAY_ERROR_STATUS,
    PayErrorCode,
} from '../enums/pay';

interface PayErrorOptions {
    /** Seconds the client should wait before retrying (sent as Retry-After). */
    retryAfter?: number;
    cause?: unknown;
}

/** A user-safe payment error: its message and status come from `common/enums/pay.ts`. */
export class PayError extends HttpException {
    readonly retryAfter?: number;

    constructor(
        readonly code: PayErrorCode,
        { retryAfter, cause }: PayErrorOptions = {},
    ) {
        super(PAY_ERROR_MESSAGES[code], PAY_ERROR_STATUS[code], { cause });
        this.retryAfter = retryAfter;
    }
}
