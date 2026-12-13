"use client";

import { useId } from "react";
import { KitSpecimen } from "@/components/features/kit-specimen";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { KIT_FIELD, KIT_NETWORKS, KIT_TOKENS } from "@/lib/data/kit";
import { KIT_SPECIMENS, KIT_STATES } from "@/lib/kit/constants";

const CHOICE_ROW = "flex min-h-target-min items-center gap-(--gaps-sm) text-base text-text";

export function KitFormChoices() {
    const { segmented, switch: switchSpec, checkbox, radio } = KIT_SPECIMENS;
    const segmentedId = useId();
    const radioId = useId();
    return (
        <>
            <KitSpecimen name={segmented.name} source={segmented.source}>
                <span id={segmentedId} className="sr-only">{segmented.name}</span>
                <SegmentedControl aria-labelledby={segmentedId} defaultValue={KIT_NETWORKS[0].value} className="w-fit">
                    {KIT_NETWORKS.map((network) => (
                        <SegmentedControlItem key={network.value} value={network.value}>{network.label}</SegmentedControlItem>
                    ))}
                </SegmentedControl>
            </KitSpecimen>
            <KitSpecimen name={switchSpec.name} source={switchSpec.source} className="flex-col items-start">
                <label className={CHOICE_ROW}>
                    <Switch defaultChecked color="primary" />
                    {KIT_FIELD.feeCover}
                </label>
                <label className={CHOICE_ROW}>
                    <Switch />
                    {KIT_FIELD.feeCover}
                </label>
                <label className={CHOICE_ROW}>
                    <Switch disabled />
                    {`${KIT_FIELD.feeCover} · ${KIT_STATES.disabled}`}
                </label>
            </KitSpecimen>
            <KitSpecimen name={checkbox.name} source={checkbox.source} className="flex-col items-start">
                <label className={CHOICE_ROW}>
                    <Checkbox defaultChecked color="primary" />
                    {KIT_FIELD.terms}
                </label>
                <label className={CHOICE_ROW}>
                    <Checkbox indeterminate />
                    {KIT_FIELD.terms}
                </label>
                <label className={CHOICE_ROW}>
                    <Checkbox disabled />
                    {`${KIT_FIELD.terms} · ${KIT_STATES.disabled}`}
                </label>
            </KitSpecimen>
            <KitSpecimen name={radio.name} source={radio.source}>
                <span id={radioId} className="sr-only">{radio.name}</span>
                <RadioGroup aria-labelledby={radioId} defaultValue={KIT_TOKENS[0].value} className="flex flex-col gap-(--gaps-xs)">
                    {KIT_TOKENS.map((token) => (
                        <label key={token.value} className={CHOICE_ROW}>
                            <RadioGroupItem value={token.value} color="primary" />
                            <span>{token.label}</span>
                            <span className="figure text-sm text-text-secondary">{token.hint}</span>
                        </label>
                    ))}
                </RadioGroup>
            </KitSpecimen>
        </>
    );
}
