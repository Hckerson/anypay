import { KitSection } from "@/components/features/kit-section";
import { KitSpecimen } from "@/components/features/kit-specimen";
import { KitFormChoices } from "@/components/sections/kit-form-choices";
import { KitFormFields } from "@/components/sections/kit-form-fields";
import { Button } from "@/components/ui/button";
import { KIT_BUTTON_SIZES, KIT_BUTTON_VARIANTS } from "@/lib/data/kit";
import { KIT_SECTIONS, KIT_SPECIMENS, KIT_STATES } from "@/lib/kit/constants";

export function KitForm() {
    const { button } = KIT_SPECIMENS;
    return (
        <KitSection title={KIT_SECTIONS.form}>
            <KitSpecimen name={button.name} source={button.source} className="flex-col items-start">
                <div className="flex flex-wrap items-center gap-(--gaps-sm)">
                    {KIT_BUTTON_VARIANTS.map((variant) => (
                        <Button key={variant} variant={variant}>{variant}</Button>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-(--gaps-sm)">
                    {KIT_BUTTON_SIZES.map((size) => (
                        <Button key={size} size={size} variant="outline">{size}</Button>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-(--gaps-sm)">
                    <Button loading>{KIT_STATES.loading}</Button>
                    <Button disabled>{KIT_STATES.disabled}</Button>
                    <Button variant="outline" disabled>{KIT_STATES.disabled}</Button>
                </div>
            </KitSpecimen>
            <KitFormFields />
            <KitFormChoices />
        </KitSection>
    );
}
