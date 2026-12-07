import { applyDecorators } from '@nestjs/common';
import { ApiExtraModels, ApiResponse } from '@nestjs/swagger';
import { ApiErrorDto } from '../dto/api-error.dto';
import {
    PAY_ERROR_MESSAGES,
    PAY_ERROR_STATUS,
    PayErrorCode,
} from '../enums/pay';

/** A code whose description needs this endpoint's context (e.g. exchange rates, not a token). */
export interface ApiErrorDoc {
    code: PayErrorCode;
    description: string;
}

/**
 * Documents each PayError an endpoint can answer with, typed as ApiErrorDto (code, retryAfter).
 * Codes sharing an HTTP status become one response, their descriptions joined.
 */
export const ApiErrors = (...errors: (PayErrorCode | ApiErrorDoc)[]) => {
    const byStatus = new Map<number, string[]>();
    for (const error of errors) {
        const { code, description } =
            typeof error === 'string'
                ? { code: error, description: PAY_ERROR_MESSAGES[error] }
                : error;
        const status = PAY_ERROR_STATUS[code];
        byStatus.set(status, [
            ...(byStatus.get(status) ?? []),
            `${code}: ${description}`,
        ]);
    }
    return applyDecorators(
        ApiExtraModels(ApiErrorDto),
        ...[...byStatus].map(([status, lines]) =>
            ApiResponse({
                status,
                type: ApiErrorDto,
                description: lines.join('; '),
            }),
        ),
    );
};
