import { useRef, useState } from "react";
import type { HealthResponseDto, InvoiceResponseDto } from "@/lib/contract/schemas";
import { useCreateInvoice } from "@/lib/hooks/use-create-invoice";
import { useInvoiceRate } from "@/lib/hooks/use-invoice-rate";
import { INITIAL_CURRENCY } from "@/lib/invoice/constants";
import { parseFiat } from "@/lib/money";
import { fieldMessagesOf, payErrorOf } from "@/lib/pay/errors";
import type { InvoiceSeed } from "@/lib/types/invoice-seed";
import { type InvoiceFormValues, validateInvoice } from "@/lib/validations/invoice";

export type InvoiceErrors = Partial<Record<keyof InvoiceFormValues, string>>;

const INITIAL: InvoiceFormValues = {
    fiatCurrency: INITIAL_CURRENCY,
    fiatMinor: "",
    destination: "",
    note: "",
    network: "DEVNET",
};

export const useInvoiceForm = (
    health: HealthResponseDto | null,
    onCreated: (invoice: InvoiceResponseDto) => void,
    seed: InvoiceSeed | null = null,
) => {
    const [values, setValues] = useState(INITIAL);
    const [errors, setErrors] = useState<InvoiceErrors>({});
    const [summary, setSummary] = useState<string | null>(null);
    const [mainnetClosed, setMainnetClosed] = useState(!health?.liveEnabled);
    const attempt = useRef<string | null>(null);
    const create = useCreateInvoice(seed);
    const rate = useInvoiceRate(values.fiatCurrency, seed?.fx);

    const set = <K extends keyof InvoiceFormValues>(field: K, value: InvoiceFormValues[K]) => {
        attempt.current = null;
        setValues((current) => ({ ...current, [field]: value }));
        setErrors((current) => ({ ...current, [field]: undefined }));
    };

    const check = (field: keyof InvoiceFormValues) => {
        const result = validateInvoice(values, rate.limit);
        const message = result.ok ? undefined : result.errors[field];
        if (values[field]) setErrors((current) => ({ ...current, [field]: message }));
    };

    const submit = () => {
        if (create.isPending) return;
        const result = validateInvoice(values, rate.limit);
        if (!result.ok) {
            setErrors(result.errors);
            setSummary(null);
            return false;
        }
        attempt.current ??= crypto.randomUUID();
        create.mutate(
            { input: result.input, key: attempt.current },
            {
                onSuccess: onCreated,
                onError: (error) => {
                    const failure = payErrorOf(error);
                    const fields = fieldMessagesOf(failure.fields) as InvoiceErrors;
                    if (failure.fields.some(({ reason }) => reason === "NETWORK_DISABLED")) {
                        setMainnetClosed(true);
                        setValues((current) => ({ ...current, network: "DEVNET" }));
                    }
                    setErrors(fields);
                    setSummary(Object.keys(fields).length ? null : failure.message);
                },
            },
        );
        return true;
    };

    const reset = () => {
        attempt.current = null;
        setValues(INITIAL);
        setErrors({});
        setSummary(null);
        create.reset();
    };

    return {
        values,
        errors,
        summary,
        mainnetClosed,
        rate,
        fiatMinor: parseFiat(values.fiatMinor),
        pending: create.isPending,
        set,
        check,
        submit,
        reset,
    };
};
