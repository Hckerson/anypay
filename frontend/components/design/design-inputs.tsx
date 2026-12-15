"use client";

import { DesignGroup } from "@/components/design/design-group";
import { DesignSection } from "@/components/design/design-section";
import { StateGrid } from "@/components/design/state-grid";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { NdekoInput } from "@/components/ui/ndeko-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DESIGN_COPY, FIELD_STATES, INPUT_VARIANTS, LAYER_COPY } from "@/lib/design/copy";
import { DESIGN_WRAP } from "@/lib/ui/design-page";

const PLACEHOLDER = "name@company.com";
const VALUE = "ada@northpine.co";
const CURRENCIES = LAYER_COPY.select.map((label) => ({ label, value: label }));

export function DesignInputs() {
    const copy = DESIGN_COPY.sections.inputs;
    return (
        <DesignSection id="inputs" title={copy.title} note={copy.note}>
            <DesignGroup title="Input">
                <StateGrid
                    rows={INPUT_VARIANTS}
                    states={FIELD_STATES}
                    cell={(variant, state, demo) => (
                        <Input
                            aria-label={`${variant} ${state}`}
                            variant={variant}
                            placeholder={PLACEHOLDER}
                            defaultValue={state === "rest" ? undefined : VALUE}
                            disabled={state === "disabled"}
                            aria-invalid={state === "error" || undefined}
                            {...demo}
                        />
                    )}
                />
            </DesignGroup>
            <DesignGroup title="Textarea and NdekoInput">
                <StateGrid
                    rows={["textarea", "ndeko-input"] as const}
                    states={FIELD_STATES}
                    cell={(row, state, demo) =>
                        row === "textarea" ? (
                            <Textarea aria-label={`textarea ${state}`} placeholder={PLACEHOLDER} disabled={state === "disabled"} aria-invalid={state === "error" || undefined} {...demo} />
                        ) : (
                            <NdekoInput aria-label={`ndeko ${state}`} placeholder={PLACEHOLDER} disabled={state === "disabled"} aria-invalid={state === "error" || undefined} {...demo} />
                        )
                    }
                />
            </DesignGroup>
            <DesignGroup title="Select, switch, checkbox">
                <div className={DESIGN_WRAP}>
                    <Select items={CURRENCIES} defaultValue={CURRENCIES[0].value}>
                        <SelectTrigger className="w-48" aria-label="Currency">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {CURRENCIES.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                    {item.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Switch aria-label="Switch on" defaultChecked />
                    <Switch aria-label="Switch off" />
                    <Switch aria-label="Switch disabled" disabled />
                    <Checkbox aria-label="Checked" defaultChecked />
                    <Checkbox aria-label="Unchecked" />
                    <Checkbox aria-label="Disabled" disabled />
                </div>
            </DesignGroup>
        </DesignSection>
    );
}
