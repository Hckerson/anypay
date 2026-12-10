import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { Response } from 'express';
import { ApiEnvelopeDto } from '../dto';
import { RAW_RESPONSE_KEY } from '../decorators/raw-response.decorator';

export type ApiResponse<T> = ApiEnvelopeDto & { data: T };

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
    T,
    ApiResponse<T> | T
> {
    constructor(private readonly reflector: Reflector) {}

    intercept(
        context: ExecutionContext,
        next: CallHandler<T>,
    ): Observable<ApiResponse<T> | T> {
        const raw = this.reflector.getAllAndOverride<boolean>(
            RAW_RESPONSE_KEY,
            [context.getHandler(), context.getClass()],
        );
        if (raw) return next.handle();

        const response = context.switchToHttp().getResponse<Response>();
        const statusCode = response.statusCode;

        return next.handle().pipe(
            map((data) => ({
                statusCode,
                message: 'Success',
                data,
                timestamp: new Date().toISOString(),
            })),
        );
    }
}
