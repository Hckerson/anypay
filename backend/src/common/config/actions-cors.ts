import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { ACTIONS_CORS_HEADERS_MIDDLEWARE } from '@solana/actions';
import { API_PREFIX } from '../../openapi';
import { ACTIONS_JSON_PATH, ACTIONS_ROUTE_PREFIXES } from '../enums/actions';

/** Blink clients (dial.to, X) and wallets call these from any origin, without credentials. */
export const ACTIONS_CORS: CorsOptions = {
    ...ACTIONS_CORS_HEADERS_MIDDLEWARE,
    credentials: false,
};

export const isActionsRoute = (path: string): boolean =>
    path === `/${ACTIONS_JSON_PATH}` ||
    ACTIONS_ROUTE_PREFIXES.some((prefix) =>
        path.startsWith(`/${API_PREFIX}/${prefix}`),
    );
