import { HttpException } from '@nestjs/common';
import {
    PAY_ERROR_MESSAGES,
    PAY_ERROR_STATUS,
    PayErrorCode,
} from '../enums/pay';
import type { FieldErrorDto } from '../dto/field-error.dto';

interface PayErrorOptions {
    /** Seconds the client should wait before retrying (sent as Retry-After). */
    retryAfter?: number;
    /** VALIDATION: the fields that failed, sent as ApiErrorDto.fields. */
    fields?: FieldErrorDto[];
    /** Replaces the code's message; only for validator detail the caller already saw before. */
    message?: string;
    cause?: unknown;
}

/** A user-safe payment error: its message and status come from `common/enums/pay.ts`. */
export class PayError extends HttpException {
    readonly retryAfter?: number;
    readonly fields?: FieldErrorDto[];

    constructor(
        readonly code: PayErrorCode,
        { retryAfter, fields, message, cause }: PayErrorOptions = {},
    ) {
        super(message ?? PAY_ERROR_MESSAGES[code], PAY_ERROR_STATUS[code], {
            cause,
        });
        this.retryAfter = retryAfter;
        this.fields = fields;
    }
}
