import {
    ConflictException,
    HttpStatus,
    Logger,
    UnprocessableEntityException,
} from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { ApiErrorDto } from '../dto';
import { FieldErrorReason } from '../enums/validation';
import { USER_EXISTS } from '../enums/auth';
import { RepoError } from '../errors/repo.error';
import { PayError } from '../errors/pay.error';
import { PAY_ERROR_MESSAGES, PayErrorCode } from '../enums/pay';
import { HttpExceptionFilter } from './http-exception.filter';

const respond = (exception: unknown) => {
    const json = jest.fn((body: ApiErrorDto) => body);
    const status = jest.fn(() => ({ json }));
    const setHeader = jest.fn();
    new HttpExceptionFilter().catch(
        exception,
        new ExecutionContextHost([{}, { status, setHeader }]),
    );
    const [[body]] = json.mock.calls;
    return { status, body, setHeader };
};

describe('HttpExceptionFilter', () => {
    let errorSpy: jest.SpyInstance;

    beforeEach(() => {
        errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    });

    afterEach(() => {
        errorSpy.mockRestore();
    });

    it('answers with exactly the error shape the Go backend sends', () => {
        const { status, body } = respond(new ConflictException(USER_EXISTS));

        expect(status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
        expect(body).toEqual({
            statusCode: HttpStatus.CONFLICT,
            message: USER_EXISTS,
            error: 'Conflict',
            timestamp: body.timestamp,
        });
        expect(errorSpy).not.toHaveBeenCalled();
    });

    it('joins validation messages into one string', () => {
        const { body } = respond(
            new UnprocessableEntityException([
                'email must be an email',
                'password is too short',
            ]),
        );

        expect(body.message).toBe(
            'email must be an email; password is too short',
        );
        expect(body.error).toBe('Unprocessable Entity');
    });

    it('sanitizes RepoError 500s and logs the underlying cause', () => {
        const cause = new Error('connection refused');
        const { status, body } = respond(
            new RepoError(
                'Failed to find unique user',
                HttpStatus.INTERNAL_SERVER_ERROR,
                cause,
            ),
        );

        expect(status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(body.message).toBe('Internal Server Error');
        expect(body.error).toBe('Internal Server Error');
        expect(errorSpy).toHaveBeenCalledWith(
            '500 Failed to find unique user',
            cause.stack,
        );
    });

    it('catches non-HTTP errors and returns a sanitized 500', () => {
        const { status, body } = respond(new Error('unexpected boom'));

        expect(status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(body.message).toBe('Internal Server Error');
        expect(body.error).toBe('Internal Server Error');
        expect(errorSpy).toHaveBeenCalledTimes(1);
    });

    it('adds the pay error code and keeps its user-safe message on a 5xx', () => {
        const { status, body, setHeader } = respond(
            new PayError(PayErrorCode.ROUTE_UNAVAILABLE),
        );

        expect(status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
        expect(body.code).toBe(PayErrorCode.ROUTE_UNAVAILABLE);
        expect(body.message).toBe(
            PAY_ERROR_MESSAGES[PayErrorCode.ROUTE_UNAVAILABLE],
        );
        expect(body.retryAfter).toBeUndefined();
        expect(setHeader).not.toHaveBeenCalled();
    });

    it('sends retryAfter in the body and the Retry-After header', () => {
        const { status, body, setHeader } = respond(
            new PayError(PayErrorCode.RATE_LIMITED, { retryAfter: 9 }),
        );

        expect(status).toHaveBeenCalledWith(HttpStatus.TOO_MANY_REQUESTS);
        expect(body).toMatchObject({
            code: PayErrorCode.RATE_LIMITED,
            retryAfter: 9,
        });
        expect(setHeader).toHaveBeenCalledWith('Retry-After', 9);
    });

    it('sends the failed fields of a VALIDATION, and none otherwise', () => {
        const fields = [
            { field: 'fiatMinor', reason: FieldErrorReason.BELOW_MIN },
        ];
        const { status, body } = respond(
            new PayError(PayErrorCode.VALIDATION, { fields }),
        );

        expect(status).toHaveBeenCalledWith(HttpStatus.UNPROCESSABLE_ENTITY);
        expect(body).toMatchObject({ code: PayErrorCode.VALIDATION, fields });
        expect(
            respond(new PayError(PayErrorCode.VALIDATION)).body,
        ).not.toHaveProperty('fields');
    });
});
