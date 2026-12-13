export const USERS_PAGE_SIZE = 20;

export const USERS_MAX_PAGE_SIZE = 100;

export const USERS_QUERY_MAX_LENGTH = 100;

export const USERS_SEARCH_DEBOUNCE_MS = 300;

export const USERS_TOAST_MS = 3200;

export const USERS_PARAMS = {
    offset: "offset",
    limit: "limit",
    q: "q",
    role: "role",
    status: "status",
    sort: "sort",
    order: "order",
    noTwoFactor: "tfa",
} as const;

export const USERS_DEFAULT_SORT = "name";

export const USERS_DEFAULT_ORDER = "asc";

export const NO_TWO_FACTOR_VALUE = "off";

export const USERS_STATUSES = ["ACTIVE", "PENDING", "SUSPENDED"] as const;

export const USERS_ROLES = ["ADMIN", "USER"] as const;

export const USERS_TABS = ["all", ...USERS_STATUSES] as const;

export const SORTABLE_COLUMNS = { name: "name", lastActive: "lastActive" } as const;

export const AFTER_CREATE_SORT = { sort: "lastActive", order: "desc" } as const;

export const USERS_DETAIL_PARAM = "user";

export const STAT_SEGMENTS = 15;

export const STAT_WARN_SHARE = 0.9;
