import { ApiErrorDto } from '../dto/api-error.dto';
import {
    PAY_ERROR_MESSAGES,
    PAY_ERROR_STATUS,
    PayErrorCode,
} from '../enums/pay';
import { ApiErrors } from './api-errors.decorator';

/** Where @nestjs/swagger stores @ApiResponse metadata on a handler. */
const API_RESPONSE_METADATA = 'swagger/apiResponse';

type Responses = Record<string, { type?: unknown; description?: string }>;

const responsesOf = (...args: Parameters<typeof ApiErrors>): Responses => {
    class Target {
        handler(): void {}
    }
    const descriptor = Object.getOwnPropertyDescriptor(
        Target.prototype,
        'handler',
    ) as PropertyDescriptor;
    ApiErrors(...args)(Target.prototype, 'handler', descriptor);
    return Reflect.getMetadata(
        API_RESPONSE_METADATA,
        descriptor.value as object,
    ) as Responses;
};

describe('ApiErrors', () => {
    it('documents each code at its status, typed as ApiErrorDto', () => {
        const responses = responsesOf(
            PayErrorCode.NOT_FOUND,
            PayErrorCode.RATE_LIMITED,
        );
        expect(responses[PAY_ERROR_STATUS[PayErrorCode.NOT_FOUND]]).toEqual(
            expect.objectContaining({
                type: ApiErrorDto,
                description: `NOT_FOUND: ${PAY_ERROR_MESSAGES[PayErrorCode.NOT_FOUND]}`,
            }),
        );
        expect(
            responses[PAY_ERROR_STATUS[PayErrorCode.RATE_LIMITED]].type,
        ).toBe(ApiErrorDto);
    });

    it('joins codes sharing a status and takes a contextual description', () => {
        const responses = responsesOf(
            PayErrorCode.VALIDATION,
            PayErrorCode.INSUFFICIENT_BALANCE,
            {
                code: PayErrorCode.PRICE_UNAVAILABLE,
                description: 'Exchange rates are unavailable',
            },
        );
        expect(
            responses[PAY_ERROR_STATUS[PayErrorCode.PRICE_UNAVAILABLE]]
                .description,
        ).toBe('PRICE_UNAVAILABLE: Exchange rates are unavailable');
        expect(
            responses[PAY_ERROR_STATUS[PayErrorCode.VALIDATION]].description,
        ).toBe(
            [PayErrorCode.VALIDATION, PayErrorCode.INSUFFICIENT_BALANCE]
                .map((code) => `${code}: ${PAY_ERROR_MESSAGES[code]}`)
                .join('; '),
        );
    });
});
