import { ValidationPipe } from '@nestjs/common';
import { IsEnum, Matches, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { FiatCurrency } from '../../../generated/prisma/enums';
import { INVOICE_MAX_MINOR, INVOICE_MIN_MINOR } from '../enums/money';
import { PayErrorCode } from '../enums/pay';
import { FieldErrorReason } from '../enums/validation';
import {
    amountFieldError,
    assertFields,
    validationException,
} from './field-errors';
import { PayError } from './pay.error';

class Leg {
    @Matches(/^\d+$/)
    outUsdcMinor: string;
}

class Body {
    @IsEnum(FiatCurrency)
    fiatCurrency: FiatCurrency;

    @ValidateNested({ each: true })
    @Type(() => Leg)
    legs: Leg[];
}

const pipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
    exceptionFactory: validationException,
});

describe('amountFieldError', () => {
    it('flags each side of the invoice limits and passes the bounds', () => {
        const usd = (minor: bigint) =>
            amountFieldError('fiatMinor', FiatCurrency.USD, minor);

        expect(usd(INVOICE_MIN_MINOR.USD - 1n)?.reason).toBe(
            FieldErrorReason.BELOW_MIN,
        );
        expect(usd(INVOICE_MAX_MINOR.USD + 1n)?.reason).toBe(
            FieldErrorReason.ABOVE_MAX,
        );
        expect(usd(INVOICE_MIN_MINOR.USD)).toBeNull();
        expect(usd(INVOICE_MAX_MINOR.USD)).toBeNull();
    });
});

describe('assertFields', () => {
    it('passes when nothing failed and throws one VALIDATION otherwise', () => {
        expect(() => assertFields([null, null])).not.toThrow();
        const field = { field: 'network', reason: FieldErrorReason.INVALID };
        expect(() => assertFields([null, field])).toThrow(
            expect.objectContaining({
                code: PayErrorCode.VALIDATION,
                fields: [field],
            }) as Error,
        );
    });
});

describe('validationException (the global ValidationPipe)', () => {
    const refuse = (value: unknown) =>
        pipe.transform(value, { type: 'body', metatype: Body }).then(
            () => null,
            (e: unknown) => e as PayError,
        );

    it('answers VALIDATION with every failed property, nested ones by path, keeping the detail', async () => {
        const error = await refuse({
            fiatCurrency: 'YEN',
            legs: [{ outUsdcMinor: '1' }, { outUsdcMinor: '-2' }],
            extra: true,
        });

        expect(error).toBeInstanceOf(PayError);
        expect(error?.code).toBe(PayErrorCode.VALIDATION);
        expect(error?.fields?.map((f) => f.field).sort()).toEqual([
            'extra',
            'fiatCurrency',
            'legs.1.outUsdcMinor',
        ]);
        expect(
            error?.fields?.every((f) => f.reason === FieldErrorReason.INVALID),
        ).toBe(true);
        expect(error?.message).toContain('fiatCurrency must be one of');
        expect(error?.message).toContain('property extra should not exist');
    });

    it('lets a valid body through', async () => {
        await expect(
            refuse({ fiatCurrency: 'USD', legs: [{ outUsdcMinor: '5' }] }),
        ).resolves.toBeNull();
    });
});
