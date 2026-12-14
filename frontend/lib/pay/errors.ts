import { HttpError } from "@/lib/api-client";
import {
    apiErrorDtoSchema,
    type FieldErrorDto,
    type PayErrorCode,
} from "@/lib/contract/schemas";
import { REQUEST_FAILED } from "@/lib/constants";
import {
    FIELD_ERROR_COPY,
    PAY_ACTION,
    PAY_ERROR_ACTION,
    PAY_ERROR_COPY,
    QUERY_RETRY_LIMIT,
    type PayAction,
} from "@/lib/pay/constants";

export type PayError = {
    code: PayErrorCode | null;
    status: number | null;
    retryAfter: number | null;
    fields: FieldErrorDto[];
    message: string;
    action: PayAction;
};

const bodySchema = apiErrorDtoSchema.partial();

const TOO_MANY_REQUESTS = 429;

const SERVER_ERROR = 500;

export const shouldRetry = (failureCount: number, error: unknown): boolean =>
    failureCount < QUERY_RETRY_LIMIT &&
    (!(error instanceof HttpError) || error.status >= SERVER_ERROR) &&
    payErrorOf(error).action !== PAY_ACTION.payOwnFee;

export const fieldMessagesOf = (
    fields: FieldErrorDto[],
): Record<string, string> =>
    Object.fromEntries(
        fields
            .toReversed()
            .map(({ field, reason }) => [field, FIELD_ERROR_COPY[reason]]),
    );

export const actionOf =(code: PayErrorCode | null): PayAction =>
    code ? PAY_ERROR_ACTION[code] : PAY_ACTION.none;

export const payErrorOf = (error: unknown): PayError => {
    if (!(error instanceof HttpError)) {
        return {
            code: null,
            status: null,
            retryAfter: null,
            fields: [],
            message: error instanceof Error ? error.message : REQUEST_FAILED,
            action: PAY_ACTION.none,
        };
    }

    const parsed = bodySchema.safeParse(error.body);
    const body = parsed.success ? parsed.data : {};
    const code =
        body.code ??
        (error.status === TOO_MANY_REQUESTS ? "RATE_LIMITED" : null);

    return {
        code,
        status: error.status,
        retryAfter: body.retryAfter ?? error.retryAfter,
        fields: body.fields ?? [],
        message: code ? PAY_ERROR_COPY[code] : (body.message ?? REQUEST_FAILED),
        action: actionOf(code),
    };
};
