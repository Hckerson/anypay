export const PASSWORD_MIN_LENGTH = 8;

export const PASSWORD_MAX_LENGTH = 72;

export const USER_EXISTS = 'User already exists';

export const USER_NOT_FOUND = 'User not found';

export const OWN_PROFILE_ONLY = 'You can only update your own profile';

export const ADMIN_ONLY_FIELDS = 'Only an admin can change role or status';

export const CANNOT_REMOVE_SELF = 'An admin cannot delete their own account';

export const BEARER_PREFIX = 'Bearer ';

/** Vercel sends `Authorization: Bearer <CRON_SECRET>` on every path-target schedule run. */
export const CRON_SECRET_MIN_LENGTH = 16;
