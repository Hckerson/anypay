/** Why one request field failed, so a form can mark that field (ApiErrorDto.fields). */
export enum FieldErrorReason {
    BELOW_MIN = 'BELOW_MIN',
    ABOVE_MAX = 'ABOVE_MAX',
    INVALID_ADDRESS = 'INVALID_ADDRESS',
    NETWORK_DISABLED = 'NETWORK_DISABLED',
    INVALID = 'INVALID',
}

/** Joins nested DTO property names into one field path, e.g. `legs.0.mint`. */
export const FIELD_PATH_SEPARATOR = '.';

/** A Solana address: 32 to 44 base58 characters. Whether it decodes to 32 bytes is checked where it is used. */
export const BASE58_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/** A SIWS nonce as `POST /auth/wallet/nonce` issues it: 32 lowercase hex characters. */
export const SIWS_NONCE_PATTERN = /^[0-9a-f]{32}$/;
