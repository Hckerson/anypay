import { Lockup } from "@/components/brand/lockup";
import { Mark } from "@/components/brand/mark";
import { KitSection } from "@/components/features/kit-section";
import { KitSpecimen } from "@/components/features/kit-specimen";
import { KIT_ADDRESS, KIT_ADDRESS_ZEROS, KIT_COLOUR_ROLES, KIT_TYPE_ROLES, KIT_TYPE_SAMPLE } from "@/lib/data/kit";
import { KIT_SECTIONS, KIT_SPECIMENS } from "@/lib/kit/constants";
import { cn } from "@/lib/utils/cn";

export function KitBrief() {
    const { colours, fonts, mark, addresses } = KIT_SPECIMENS;
    return (
        <KitSection title={KIT_SECTIONS.brief}>
            <KitSpecimen name={colours.name} source={colours.source} className="grid grid-cols-2 gap-(--gaps-sm) sm:grid-cols-4">
                {KIT_COLOUR_ROLES.map((role) => (
                    <figure key={role.token} className="flex flex-col gap-(--gaps-xs)">
                        <span
                            className="h-12 rounded-md border border-border"
                            style={{ background: `var(--colors-${role.token})` }}
                        />
                        <figcaption className="flex flex-col">
                            <span className="text-label text-text">{role.job}</span>
                            <span className="addr text-caption text-text-secondary">{role.token}</span>
                        </figcaption>
                    </figure>
                ))}
            </KitSpecimen>
            <KitSpecimen name={fonts.name} source={fonts.source} className="flex-col items-start gap-(--gaps-sm)">
                {KIT_TYPE_ROLES.map((type) => (
                    <p key={type.role} className="flex w-full items-baseline gap-(--gaps-md)">
                        <span className="addr w-16 shrink-0 text-caption text-text-secondary">{type.role}</span>
                        <span className={cn("min-w-0 truncate text-text", type.className)}>{KIT_TYPE_SAMPLE}</span>
                    </p>
                ))}
                <p className="addr text-base text-text">{KIT_ADDRESS}</p>
            </KitSpecimen>
            <KitSpecimen name={mark.name} source={mark.source}>
                <Mark className="size-12" />
                <Mark className="size-12" tone="mono" />
                <Mark className="size-12" variant="glyph" />
                <Lockup />
            </KitSpecimen>
            <KitSpecimen name={addresses.name} source={addresses.source}>
                <p className="addr text-h4 text-text">{KIT_ADDRESS_ZEROS}</p>
            </KitSpecimen>
        </KitSection>
    );
}
