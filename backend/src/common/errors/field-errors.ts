import type { ValidationError } from 'class-validator';
import type { FieldErrorDto } from '../dto/field-error.dto';
import type { FiatCurrency } from '../../../generated/prisma/enums';
import { INVOICE_MAX_MINOR, INVOICE_MIN_MINOR } from '../enums/money';
import { PayErrorCode } from '../enums/pay';
import { FIELD_PATH_SEPARATOR, FieldErrorReason } from '../enums/validation';
import { PayError } from './pay.error';

const DETAIL_SEPARATOR = '; ';

/** BELOW_MIN or ABOVE_MAX against the invoice limits for the currency; null when in range. */
export const amountFieldError = (
    field: string,
    currency: FiatCurrency,
    minor: bigint,
): FieldErrorDto | null => {
    if (minor < INVOICE_MIN_MINOR[currency]) {
        return { field, reason: FieldErrorReason.BELOW_MIN };
    }
    if (minor > INVOICE_MAX_MINOR[currency]) {
        return { field, reason: FieldErrorReason.ABOVE_MAX };
    }
    return null;
};

/** Throws one VALIDATION naming every failed field; passes when none failed. */
export const assertFields = (checks: (FieldErrorDto | null)[]): void => {
    const fields = checks.filter((f): f is FieldErrorDto => f !== null);
    if (fields.length > 0) {
        throw new PayError(PayErrorCode.VALIDATION, { fields });
    }
};

const flatten = (
    errors: ValidationError[],
    parent?: string,
): { path: string; details: string[] }[] =>
    errors.flatMap((e) => {
        const path = parent
            ? `${parent}${FIELD_PATH_SEPARATOR}${e.property}`
            : e.property;
        const own = Object.values(e.constraints ?? {});
        return [
            ...(own.length > 0 ? [{ path, details: own }] : []),
            ...flatten(e.children ?? [], path),
        ];
    });

/** The global ValidationPipe's error: VALIDATION, each failed property, and the validator detail. */
export const validationException = (errors: ValidationError[]): PayError => {
    const failed = flatten(errors);
    return new PayError(PayErrorCode.VALIDATION, {
        fields: failed.map(({ path }) => ({
            field: path,
            reason: FieldErrorReason.INVALID,
        })),
        message:
            failed.flatMap((f) => f.details).join(DETAIL_SEPARATOR) ||
            undefined,
    });
};
