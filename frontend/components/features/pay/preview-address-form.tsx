"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { isSolanaAddress } from "@/lib/pay/address";
import {
    PREVIEW_COPY,
    PREVIEW_SAMPLE_ADDRESS,
} from "@/lib/pay/picker-constants";

type PreviewAddressFormProps = {
    pending: boolean;
    onSubmit: (address: string) => void;
};

export function PreviewAddressForm({
    pending,
    onSubmit,
}: PreviewAddressFormProps) {
    const [value, setValue] = useState("");
    const [invalid, setInvalid] = useState(false);

    const submit = (address: string) => {
        const trimmed = address.trim();
        const ok = isSolanaAddress(trimmed);
        setInvalid(!ok);
        if (ok) onSubmit(trimmed);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        submit(value);
    };

    const useSample = () => {
        setValue(PREVIEW_SAMPLE_ADDRESS);
        submit(PREVIEW_SAMPLE_ADDRESS);
    };

    return (
        <form
            noValidate
            onSubmit={handleSubmit}
            className="flex flex-col gap-(--gaps-sm)"
        >
            <Field invalid={invalid}>
                <FieldLabel>{PREVIEW_COPY.label}</FieldLabel>
                <div className="flex flex-wrap gap-(--gaps-sm)">
                    <Input
                        value={value}
                        onChange={(event) => {
                            setValue(event.target.value);
                            setInvalid(false);
                        }}
                        autoComplete="off"
                        spellCheck={false}
                        className="min-w-0 flex-1 basis-64 font-mono"
                    />
                    <Button type="submit" loading={pending}>
                        {PREVIEW_COPY.submit}
                    </Button>
                </div>
                <FieldError match={invalid}>{PREVIEW_COPY.invalid}</FieldError>
            </Field>
            <Button
                type="button"
                size="sm"
                emphasis="quiet"
                tone="neutral"
                className="self-start"
                onClick={useSample}
            >
                {PREVIEW_COPY.sample}
            </Button>
        </form>
    );
}
