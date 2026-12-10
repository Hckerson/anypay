import { INestApplication, ValidationPipe } from '@nestjs/common';
import { validationException } from './common/errors/field-errors';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type {
    CorsOptions,
    CorsOptionsDelegate,
} from '@nestjs/common/interfaces/external/cors-options.interface';
import type { Request } from 'express';
import { ACTIONS_CORS, isActionsRoute } from './common/config/actions-cors';
import { API_PREFIX, GLOBAL_PREFIX_OPTIONS } from './openapi';
import {
    AUTHORIZATION_HEADER,
    CONTENT_TYPE_HEADER,
    REQUEST_ID_HEADER,
    RETRY_AFTER_HEADER,
} from './common/enums/observability';
import { IDEMPOTENCY_KEY_HEADER } from './common/enums/pay';
import { requestIdMiddleware } from './common/observability/request-id';
import { createMetricsMiddleware } from './common/observability/metrics.middleware';
import { MetricsService } from './common/observability/metrics.service';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';

export const configureApp = (app: INestApplication): void => {
    const config = app.get(ConfigService);
    const metrics = app.get(MetricsService);

    app.use(requestIdMiddleware);
    app.use(createMetricsMiddleware(metrics));
    app.setGlobalPrefix(API_PREFIX, GLOBAL_PREFIX_OPTIONS);

    const appCors: CorsOptions = {
        origin: config.getOrThrow<string>('FRONTEND_URL'),
        credentials: true,
        methods: ['GET', 'POST', 'PATCH', 'DELETE'],
        allowedHeaders: [
            AUTHORIZATION_HEADER,
            CONTENT_TYPE_HEADER,
            REQUEST_ID_HEADER,
            IDEMPOTENCY_KEY_HEADER,
        ],
        exposedHeaders: [REQUEST_ID_HEADER, RETRY_AFTER_HEADER],
    };
    // Blink and Solana Pay routes answer any origin (Actions spec); everything else only the frontend.
    const cors: CorsOptionsDelegate<Request> = (req, callback) =>
        callback(null, isActionsRoute(req.path) ? ACTIONS_CORS : appCors);
    app.enableCors(cors);

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
            forbidNonWhitelisted: true,
            exceptionFactory: validationException,
        }),
    );

    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new ResponseInterceptor(app.get(Reflector)));
};
