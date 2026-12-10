export const DEFAULT_JUPITER_API_BASE_URL = 'https://api.jup.ag';

export const JUPITER_API_KEY_HEADER = 'x-api-key';

export const JUPITER_ORDER_PATH = '/swap/v2/order';

export const JUPITER_BUILD_PATH = '/swap/v2/build';

export const JUPITER_SWAP_MODE_EXACT_OUT = 'ExactOut';

export const JUPITER_TIMEOUT_MS = 8_000;

export const JUPITER_ORDER_CACHE_PREFIX = 'jupiter:order';

export const JUPITER_ORDER_CACHE_TTL_SECONDS = 10;

/** Upstream rate-limit reset header (epoch seconds) used when Retry-After is absent. */
export const RATE_LIMIT_RESET_HEADER = 'x-ratelimit-reset';

export const DEFAULT_RETRY_AFTER_SECONDS = 1;
