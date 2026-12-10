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
