"use client";

import { InvoiceRate } from "@/components/sections/invoice-rate";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CURRENCY_NAMES, FIAT_CURRENCIES, INVOICE_COPY } from "@/lib/invoice/constants";
import type { useInvoiceForm } from "@/lib/hooks/use-invoice-form";
import { type FiatCurrency, formatFiat } from "@/lib/money";

type Form = ReturnType<typeof useInvoiceForm>;

const ITEMS = FIAT_CURRENCIES.map((code) => ({ value: code, label: `${code} · ${CURRENCY_NAMES[code]}` }));

export function InvoiceAmountField({ form, amountId }: { form: Form; amountId: string }) {
    const { values, errors, rate } = form;
    const currency = values.fiatCurrency;
    const limits =
        rate.limitState === "ready" && rate.limit
            ? INVOICE_COPY.limits(formatFiat(rate.limit.minMinor, currency), formatFiat(rate.limit.maxMinor, currency))
            : rate.limitState === "loading"
              ? INVOICE_COPY.limitsLoading
              : INVOICE_COPY.limitsUnavailable;
    return (
        <div className="flex flex-col gap-(--gaps-md)">
            <div className="grid gap-(--gaps-md) sm:grid-cols-[10rem_1fr]">
                <Field className="flex flex-col gap-(--gaps-xs)">
                    <FieldLabel>{INVOICE_COPY.currency}</FieldLabel>
                    <Select<FiatCurrency> items={ITEMS} value={currency} onValueChange={(value) => value && form.set("fiatCurrency", value)}>
                        <SelectTrigger className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {ITEMS.map((item) => (
                                <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
                <Field invalid={Boolean(errors.fiatMinor)} className="flex flex-col gap-(--gaps-xs)">
                    <FieldLabel>{INVOICE_COPY.amount}</FieldLabel>
                    <Input
                        id={amountId}
                        inputMode="decimal"
                        autoComplete="off"
                        className="figure"
                        value={values.fiatMinor}
                        onValueChange={(value: string) => form.set("fiatMinor", value)}
                        onBlur={() => form.check("fiatMinor")}
                        startAddon={<span className="text-text-secondary">{currency}</span>}
                    />
                    <FieldDescription>{limits}</FieldDescription>
                    {errors.fiatMinor ? <FieldError match>{errors.fiatMinor}</FieldError> : null}
                </Field>
            </div>
            <InvoiceRate
                currency={currency}
                fiatMinor={form.fiatMinor}
                rate={rate.rate}
                scale={rate.scale}
                quotedAt={rate.quotedAt}
                state={rate.rateState}
                onRetry={rate.retry}
            />
        </div>
    );
}
