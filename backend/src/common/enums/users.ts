export const USER_QUERY_MAX_LENGTH = 100;

/** Columns GET /api/users can sort by; `name` sorts on fullName. */
export enum UserSort {
    NAME = 'name',
    LAST_ACTIVE = 'lastActive',
    CREATED_AT = 'createdAt',
}

export enum SortOrder {
    ASC = 'asc',
    DESC = 'desc',
}

export const DEFAULT_USER_SORT = UserSort.CREATED_AT;

export const DEFAULT_SORT_ORDER = SortOrder.ASC;
