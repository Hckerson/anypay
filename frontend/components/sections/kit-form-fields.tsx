"use client";

import { KitSpecimen } from "@/components/features/kit-specimen";
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { KIT_ADDRESS, KIT_CURRENCIES, KIT_FIELD } from "@/lib/data/kit";
import { KIT_SPECIMENS, KIT_STATES } from "@/lib/kit/constants";

const FIELD_CLASS = "flex w-full flex-col gap-(--gaps-xs)";

export function KitFormFields() {
    const { field, textarea, select } = KIT_SPECIMENS;
    return (
        <>
            <KitSpecimen name={field.name} source={field.source} className="flex-col items-stretch">
                <Field className={FIELD_CLASS}>
                    <FieldLabel>{`${KIT_FIELD.label} · ${KIT_STATES.default}`}</FieldLabel>
                    <Input defaultValue={KIT_FIELD.value} inputMode="decimal" className="figure" startAddon={<span className="text-text-secondary">NGN</span>} />
                    <FieldDescription>{KIT_FIELD.hint}</FieldDescription>
                </Field>
                <Field invalid className={FIELD_CLASS}>
                    <FieldLabel>{`${KIT_FIELD.label} · ${KIT_STATES.invalid}`}</FieldLabel>
                    <Input defaultValue="50" inputMode="decimal" className="figure" />
                    <FieldError match>{KIT_FIELD.error}</FieldError>
                </Field>
                <Field className={FIELD_CLASS}>
                    <FieldLabel>{`${KIT_FIELD.label} · ${KIT_STATES.cubbyControl}`}</FieldLabel>
                    <FieldControl defaultValue={KIT_FIELD.value} inputMode="decimal" />
                    <FieldDescription>{KIT_FIELD.hint}</FieldDescription>
                </Field>
                <Field disabled className={FIELD_CLASS}>
                    <FieldLabel>{`${KIT_FIELD.label} · ${KIT_STATES.disabled}`}</FieldLabel>
                    <Input defaultValue={KIT_ADDRESS} disabled className="addr" />
                </Field>
            </KitSpecimen>
            <KitSpecimen name={textarea.name} source={textarea.source} className="flex-col items-stretch">
                <Field className={FIELD_CLASS}>
                    <FieldLabel>{textarea.name}</FieldLabel>
                    <Textarea rows={2} defaultValue={KIT_FIELD.note} />
                </Field>
            </KitSpecimen>
            <KitSpecimen name={select.name} source={select.source} className="flex-col items-stretch">
                <Field className={FIELD_CLASS}>
                    <FieldLabel>{select.name}</FieldLabel>
                    <Select items={KIT_CURRENCIES} defaultValue={KIT_CURRENCIES[0].value}>
                        <SelectTrigger className="w-full sm:w-64">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {KIT_CURRENCIES.map((item) => (
                                <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
            </KitSpecimen>
        </>
    );
}
