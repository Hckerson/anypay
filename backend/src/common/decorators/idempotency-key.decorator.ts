import {
    createParamDecorator,
    ExecutionContext,
    ParseUUIDPipe,
} from '@nestjs/common';
import type { Request } from 'express';
import { IDEMPOTENCY_KEY_HEADER, PayErrorCode } from '../enums/pay';
import { PayError } from '../errors/pay.error';

const keyPipe = new ParseUUIDPipe({
    exceptionFactory: () => new PayError(PayErrorCode.VALIDATION),
});

const header = createParamDecorator(
    (_: unknown, ctx: ExecutionContext) =>
        ctx.switchToHttp().getRequest<Request>().header(IDEMPOTENCY_KEY_HEADER),
);

/** The Idempotency-Key header as a UUID; missing or malformed → PayError(VALIDATION). */
export const IdempotencyKey = () => header(keyPipe);
