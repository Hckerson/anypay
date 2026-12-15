import { DesignGroup } from "@/components/design/design-group";
import { DesignSection } from "@/components/design/design-section";
import { DEPTH_LEVELS, DESIGN_COPY, RADIUS_STEPS } from "@/lib/design/copy";
import { DESIGN_RADIUS_TILE, DESIGN_TILE_CAPTION, DESIGN_TILES } from "@/lib/ui/design-page";
import { cn } from "@/lib/utils/cn";

const DEPTH_CLASS = {
    1: "bg-card shadow-depth-1",
    2: "bg-card shadow-depth-2",
    3: "bg-surface-3 shadow-depth-3",
    4: "bg-surface-4 shadow-depth-4",
} as const;

const RADIUS_CLASS = {
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    card: "rounded-card",
    dialog: "rounded-dialog",
    full: "rounded-full",
} as const;

export function DesignFoundations() {
    const copy = DESIGN_COPY.sections.foundations;
    return (
        <DesignSection id="foundations" title={copy.title} note={copy.note}>
            <DesignGroup title="Depth levels">
                <div className={DESIGN_TILES}>
                    {DEPTH_LEVELS.map((item) => (
                        <div key={item.level} className={cn("flex h-28 flex-col justify-between rounded-xl p-4", DEPTH_CLASS[item.level])}>
                            <span className="text-label text-text">{`Level ${item.level}`}</span>
                            <span className={DESIGN_TILE_CAPTION}>
                                <span>{item.surface}</span>
                                <span>{item.parts}</span>
                            </span>
                        </div>
                    ))}
                </div>
            </DesignGroup>
            <DesignGroup title="Radius ladder">
                <div className={DESIGN_TILES}>
                    {RADIUS_STEPS.map((step) => (
                        <div key={step.name} className="flex flex-col gap-2">
                            <div className={cn(DESIGN_RADIUS_TILE, RADIUS_CLASS[step.name])}>{`${step.name} · ${step.px}`}</div>
                            <span className={DESIGN_TILE_CAPTION}>{step.parts}</span>
                        </div>
                    ))}
                </div>
            </DesignGroup>
        </DesignSection>
    );
}
