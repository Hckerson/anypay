export const PASSWORD_MIN_LENGTH = 8;

export const PASSWORD_MAX_LENGTH = 72;

export const USER_EXISTS = 'User already exists';

export const USER_NOT_FOUND = 'User not found';

export const OWN_PROFILE_ONLY = 'You can only update your own profile';

export const ADMIN_ONLY_FIELDS = 'Only an admin can change role or status';

export const CANNOT_REMOVE_SELF = 'An admin cannot delete their own account';

/** A JWT `iat` counts whole seconds. */
export const MS_PER_SECOND = 1_000;

export const BEARER_PREFIX = 'Bearer ';

/** Vercel sends `Authorization: Bearer <CRON_SECRET>` on every path-target schedule run. */
export const CRON_SECRET_MIN_LENGTH = 16;

export const ACCOUNT_SUSPENDED = 'This account is suspended';

export const INVALID_CREDENTIALS = 'Invalid credentials';

/** A password signs in with an email, so an account without one can't hold a password. */
export const PASSWORD_NEEDS_EMAIL =
    'This account signs in with a wallet and has no email, so it has no password';

/** A wallet account has no password hash, so there is nothing to change. */
export const NO_PASSWORD_SET =
    'This account signs in with a wallet and has no password to change';

/** 400, not 401: a 401 tells the frontend the session ended and signs the user out. */
export const WRONG_CURRENT_PASSWORD = 'Your current password is incorrect';

/** PATCH sets a password only for an admin resetting someone else's; your own needs the current one. */
export const OWN_PASSWORD_NEEDS_CURRENT =
    'Change your own password with your current password';

/** Sign In With Solana (SIWS). */
export const SIWS_STATEMENT = 'Sign in to AnyPay with this wallet.';

export const SIWS_VERSION = '1';

/** A sign-in request lives this long, in Redis and in the message the wallet shows. */
export const SIWS_TTL_SECONDS = 300;

export const SIWS_NONCE_BYTES = 16;

export const SIWS_KEY_PREFIX = 'auth:siws:';

export const SIWS_EXPIRED = 'Sign-in expired. Start again.';

export const SIWS_INVALID = 'The wallet signature did not match this sign-in';
