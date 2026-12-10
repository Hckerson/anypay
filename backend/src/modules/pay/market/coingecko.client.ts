import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { z } from 'zod';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { RETRY_AFTER_HEADER } from '../../../common/enums/observability';
import { RATE_LIMIT_RESET_HEADER } from '../../../common/enums/external';
import {
    COINGECKO_API_KEY_HEADER,
    COINGECKO_TIMEOUT_MS,
} from '../../../common/enums/coingecko';
import { retryAfterSeconds } from '../../../lib/retry-after';

type Params = Record<string, string>;

/**
 * Keeps every JSON number as its exact source text (Node's JSON.parse source access),
 * so a CoinGecko price reaches `decimalToScaled` without ever becoming a float (BR-2).
 */
const keepNumbersAsText = (
    _key: string,
    value: unknown,
    context?: { source?: string },
): unknown =>
    typeof value === 'number' && context?.source !== undefined
        ? context.source
        : value;

/** The only code that talks to CoinGecko. The key never leaves the backend (BR-10). */
@Injectable()
export class CoinGeckoClient {
    private readonly logger = new Logger(CoinGeckoClient.name);

    constructor(private readonly config: ConfigService) {}

    /** GET a path and validate the body. Outages and bad bodies are PRICE_UNAVAILABLE, never a fallback (BR-8). */
    get<T>(path: string, params: Params, schema: z.ZodType<T>): Promise<T> {
        return this.request(path, params, schema, false) as Promise<T>;
    }

    /** As `get`, but a 404 (CoinGecko doesn't know the token) resolves to null. */
    find<T>(
        path: string,
        params: Params,
        schema: z.ZodType<T>,
    ): Promise<T | null> {
        return this.request(path, params, schema, true);
    }

    private async request<T>(
        path: string,
        params: Params,
        schema: z.ZodType<T>,
        notFoundAsNull: boolean,
    ): Promise<T | null> {
        const apiKey = this.config.get<string>('COINGECKO_API_KEY');
        // Only the route template is logged: addresses in the path are user input.
        const op = path.split('/').slice(0, 4).join('/');
        if (!apiKey) {
            this.logger.warn(
                `coingecko ${op} skipped: COINGECKO_API_KEY unset`,
            );
            throw new PayError(PayErrorCode.PRICE_UNAVAILABLE);
        }
        const base = this.config
            .getOrThrow<string>('COINGECKO_API_BASE_URL')
            .replace(/\/$/, '');
        const query = new URLSearchParams(params).toString();
        const started = performance.now();
        const elapsed = () => Math.round(performance.now() - started);

        let response: Response;
        try {
            response = await fetch(
                `${base}${path}${query ? `?${query}` : ''}`,
                {
                    headers: {
                        [COINGECKO_API_KEY_HEADER]: apiKey,
                        accept: 'application/json',
                    },
                    signal: AbortSignal.timeout(COINGECKO_TIMEOUT_MS),
                },
            );
        } catch (error) {
            this.logger.warn(`coingecko ${op} failed after ${elapsed()}ms`);
            throw new PayError(PayErrorCode.PRICE_UNAVAILABLE, {
                cause: error,
            });
        }
        this.logger.log(`coingecko ${op} ${response.status} ${elapsed()}ms`);

        // 429s still spend credits, so the caller backs off instead of retrying (brief §6).
        if (response.status === Number(HttpStatus.TOO_MANY_REQUESTS)) {
            throw new PayError(PayErrorCode.RATE_LIMITED, {
                retryAfter: retryAfterSeconds(
                    response.headers.get(RETRY_AFTER_HEADER),
                    response.headers.get(RATE_LIMIT_RESET_HEADER),
                    Date.now(),
                ),
            });
        }
        if (
            notFoundAsNull &&
            response.status === Number(HttpStatus.NOT_FOUND)
        ) {
            return null;
        }
        if (!response.ok) {
            throw new PayError(PayErrorCode.PRICE_UNAVAILABLE);
        }

        let body: unknown;
        try {
            body = JSON.parse(await response.text(), keepNumbersAsText);
        } catch {
            body = undefined;
        }
        const parsed = schema.safeParse(body);
        if (!parsed.success) {
            this.logger.warn(`coingecko ${op} returned an unexpected body`);
            throw new PayError(PayErrorCode.PRICE_UNAVAILABLE, {
                cause: parsed.error,
            });
        }
        return parsed.data;
    }
}
