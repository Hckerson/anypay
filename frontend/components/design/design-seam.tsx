import { DesignGroup } from "@/components/design/design-group";
import { DesignHoldDemo } from "@/components/design/design-hold-demo";
import { DesignSection } from "@/components/design/design-section";
import { DesignStepDemo } from "@/components/design/design-step-demo";
import { SettleSeam } from "@/components/ui/settle-seam";
import { DESIGN_COPY } from "@/lib/design/copy";
import { SEAM_SEGMENTS } from "@/lib/ui/settle-seam";

const STATES = [0, 6, SEAM_SEGMENTS] as const;

export function DesignSeam() {
    const copy = DESIGN_COPY.sections.seam;
    return (
        <DesignSection id="seam" title={copy.title} note={copy.note}>
            <DesignGroup title="Segmented, part, joined">
                <div className="flex max-w-md flex-col gap-(--gaps-xl) py-(--gaps-md)">
                    {STATES.map((joined) => (
                        <div key={joined} className="relative h-px">
                            <SettleSeam joined={joined} className="inset-x-0" />
                        </div>
                    ))}
                </div>
            </DesignGroup>
            <DesignGroup title="Checkout stepper">
                <DesignStepDemo />
            </DesignGroup>
            <DesignGroup title="Price hold">
                <DesignHoldDemo />
            </DesignGroup>
        </DesignSection>
    );
}
