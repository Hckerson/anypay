import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignActions } from "@/components/design/design-actions";
import { DesignFoundations } from "@/components/design/design-foundations";
import { DesignIdentity } from "@/components/design/design-identity";
import { DesignInputs } from "@/components/design/design-inputs";
import { DesignLayers } from "@/components/design/design-layers";
import { DesignIllustrations } from "@/components/design/design-illustrations";
import { DesignSeam } from "@/components/design/design-seam";
import { DesignSurfaces } from "@/components/design/design-surfaces";
import { MainContent } from "@/components/layout/main-content";
import { DESIGN_COPY } from "@/lib/design/copy";
import { DESIGN_MAIN, DESIGN_NOTE } from "@/lib/ui/design-page";
import { samplesOn } from "@/lib/utils/samples";

export const metadata: Metadata = { title: DESIGN_COPY.title, robots: { index: false, follow: false } };

export default function DesignPage() {
    if (!samplesOn()) notFound();
    return (
        <MainContent className={DESIGN_MAIN}>
            <header className="flex flex-col gap-2">
                <h1 className="font-heading text-h2 text-text">{DESIGN_COPY.title}</h1>
                <p className={DESIGN_NOTE}>{DESIGN_COPY.lede}</p>
                <p className={DESIGN_NOTE}>{DESIGN_COPY.exampleNote}</p>
                <p className={DESIGN_NOTE}>{DESIGN_COPY.forcedNote}</p>
            </header>
            <DesignFoundations />
            <DesignActions />
            <DesignInputs />
            <DesignSurfaces />
            <DesignLayers />
            <DesignSeam />
            <DesignIllustrations />
            <DesignIdentity />
        </MainContent>
    );
}
