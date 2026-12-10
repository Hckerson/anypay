/** A blank env value counts as absent, so defaults and "required" behave the same for both. */
export const blankAsAbsent = (value: unknown): unknown =>
    typeof value === 'string' && value.trim() === '' ? undefined : value;
