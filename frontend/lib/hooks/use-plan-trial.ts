import { useState } from "react";
import type { FxResponseDto, PreviewPlanRequestDto } from "@/lib/contract/schemas";
import { useInvoiceRate } from "@/lib/hooks/use-invoice-rate";
import { usePreviewPlan } from "@/lib/hooks/use-preview-plan";
import { INITIAL_CURRENCY } from "@/lib/invoice/constants";
import { type FiatCurrency, parseFiat } from "@/lib/money";
import { amountError } from "@/lib/preview/plan-trial";
import type { AmountForm } from "@/lib/types/amount-form";

export const usePlanTrial = (address: string | null, fxSeed: FxResponseDto | null = null) => {
    const [values, setValues] = useState<AmountForm["values"]>({ fiatCurrency: INITIAL_CURRENCY, fiatMinor: "" });
    const [errors, setErrors] = useState<AmountForm["errors"]>({});
    const [request, setRequest] = useState<PreviewPlanRequestDto | null>(null);
    const rate = useInvoiceRate(values.fiatCurrency, fxSeed);
    const plan = usePreviewPlan(request);

    const set = ((field: "fiatCurrency" | "fiatMinor", value: string) => {
        setValues((current) => ({ ...current, [field]: value }));
        setErrors({});
        setRequest(null);
    }) as AmountForm["set"];

    const check = () => {
        if (values.fiatMinor) setErrors({ fiatMinor: amountError(values.fiatMinor, values.fiatCurrency, rate.limit) });
    };

    const submit = () => {
        const error = amountError(values.fiatMinor, values.fiatCurrency, rate.limit);
        const fiatMinor = parseFiat(values.fiatMinor);
        if (error || !fiatMinor || !address) return setErrors({ fiatMinor: error });
        setRequest({ address, fiatCurrency: values.fiatCurrency as FiatCurrency, fiatMinor });
    };

    const form: AmountForm = { values, errors, rate, fiatMinor: parseFiat(values.fiatMinor), set, check };
    return { form, submit, plan, requested: request !== null };
};
