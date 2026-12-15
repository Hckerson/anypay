"use client";

import { DesignGroup } from "@/components/design/design-group";
import { DesignSection } from "@/components/design/design-section";
import { StateGrid } from "@/components/design/state-grid";
import { Button } from "@/components/ui/button";
import { KarauiButton } from "@/components/ui/karaui-button";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { BUTTON_VARIANTS, DEMO_STATES, DESIGN_COPY, KARAUI_VARIANTS, NDEKO_VARIANTS } from "@/lib/design/copy";
import { DESIGN_WRAP } from "@/lib/ui/design-page";

const LABEL = "Pay bill";
const SIZES = ["sm", "default", "lg"] as const;
const PERIODS = ["Day", "Week", "Month"] as const;

export function DesignActions() {
    const copy = DESIGN_COPY.sections.actions;
    return (
        <DesignSection id="actions" title={copy.title} note={copy.note}>
            <DesignGroup title="Button">
                <StateGrid
                    rows={BUTTON_VARIANTS}
                    states={DEMO_STATES}
                    cell={(variant, state, demo) => (
                        <Button variant={variant} disabled={state === "disabled"} loading={state === "loading"} {...demo}>
                            {LABEL}
                        </Button>
                    )}
                />
            </DesignGroup>
            <DesignGroup title="Button sizes">
                <div className={DESIGN_WRAP}>
                    {SIZES.map((size) => (
                        <Button key={size} size={size}>
                            {`${LABEL} · ${size}`}
                        </Button>
                    ))}
                </div>
            </DesignGroup>
            <DesignGroup title="NdekoButton (dense wrapper)">
                <StateGrid
                    rows={NDEKO_VARIANTS}
                    states={DEMO_STATES.filter((state) => state !== "loading")}
                    cell={(variant, state, demo) => (
                        <NdekoButton variant={variant} disabled={state === "disabled"} {...demo}>
                            {LABEL}
                        </NdekoButton>
                    )}
                />
            </DesignGroup>
            <DesignGroup title="KarauiButton (spring wrapper)">
                <StateGrid
                    rows={KARAUI_VARIANTS}
                    states={DEMO_STATES.filter((state) => state !== "loading")}
                    cell={(variant, state, demo) => (
                        <KarauiButton variant={variant} disabled={state === "disabled"} {...demo}>
                            {LABEL}
                        </KarauiButton>
                    )}
                />
            </DesignGroup>
            <DesignGroup title="Segmented control">
                <SegmentedControl defaultValue={PERIODS[1]} aria-label="Period" className="w-fit">
                    {PERIODS.map((period) => (
                        <SegmentedControlItem key={period} value={period}>
                            {period}
                        </SegmentedControlItem>
                    ))}
                </SegmentedControl>
            </DesignGroup>
        </DesignSection>
    );
}
