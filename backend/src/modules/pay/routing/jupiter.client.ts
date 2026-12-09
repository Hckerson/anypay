import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { z } from 'zod';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { RETRY_AFTER_HEADER } from '../../../common/enums/observability';
import {
    JUPITER_API_KEY_HEADER,
    JUPITER_BUILD_PATH,
    JUPITER_ORDER_PATH,
    JUPITER_TIMEOUT_MS,
    RATE_LIMIT_RESET_HEADER,
} from '../../../common/enums/external';
import { retryAfterSeconds } from '../../../lib/retry-after';
import {
    type JupiterBuild,
    type JupiterOrder,
    jupiterBuildSchema,
    jupiterOrderSchema,
} from './jupiter.schema';

type Params = Record<string, string>;

/**
 * The only code that talks to Jupiter Swap V2. A transport failure (unset key, DNS, timeout,
 * 5xx) is ROUTING_UNAVAILABLE, an outage worth retrying; only Jupiter's own refusal (4xx such
 * as 400 "Failed to get quotes") is ROUTE_UNAVAILABLE, so a blip never reads as "no route".
 */
@Injectable()
export class JupiterClient {
    private readonly logger = new Logger(JupiterClient.name);

    constructor(private readonly config: ConfigService) {}

    order(params: Params): Promise<JupiterOrder> {
        return this.get(JUPITER_ORDER_PATH, params, jupiterOrderSchema);
    }

    build(params: Params): Promise<JupiterBuild> {
        return this.get(JUPITER_BUILD_PATH, params, jupiterBuildSchema);
    }

    private async get<T>(
        path: string,
        params: Params,
        schema: z.ZodType<T>,
    ): Promise<T> {
        const apiKey = this.config.get<string>('JUPITER_API_KEY');
        if (!apiKey) {
            this.logger.warn(`jupiter ${path} skipped: JUPITER_API_KEY unset`);
            throw new PayError(PayErrorCode.ROUTING_UNAVAILABLE);
        }
        const base = this.config
            .getOrThrow<string>('JUPITER_API_BASE_URL')
            .replace(/\/$/, '');
        const started = performance.now();
        const elapsed = () => Math.round(performance.now() - started);

        let response: Response;
        try {
            response = await fetch(
                `${base}${path}?${new URLSearchParams(params).toString()}`,
                {
                    headers: {
                        [JUPITER_API_KEY_HEADER]: apiKey,
                        accept: 'application/json',
                    },
                    signal: AbortSignal.timeout(JUPITER_TIMEOUT_MS),
                },
            );
        } catch (error) {
            this.logger.warn(`jupiter ${path} failed after ${elapsed()}ms`);
            throw new PayError(PayErrorCode.ROUTING_UNAVAILABLE, {
                cause: error,
            });
        }
        this.logger.log(`jupiter ${path} ${response.status} ${elapsed()}ms`);

        if (response.status === 429) {
            throw new PayError(PayErrorCode.RATE_LIMITED, {
                retryAfter: retryAfterSeconds(
                    response.headers.get(RETRY_AFTER_HEADER),
                    response.headers.get(RATE_LIMIT_RESET_HEADER),
                    Date.now(),
                ),
            });
        }
        if (!response.ok) {
            throw new PayError(
                response.status >= 500
                    ? PayErrorCode.ROUTING_UNAVAILABLE
                    : PayErrorCode.ROUTE_UNAVAILABLE,
            );
        }

        const parsed = schema.safeParse(
            await response.json().catch(() => undefined),
        );
        if (!parsed.success) {
            this.logger.warn(`jupiter ${path} returned an unexpected body`);
            throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE, {
                cause: parsed.error,
            });
        }
        return parsed.data;
    }
}
