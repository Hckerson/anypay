import { DesignSection } from "@/components/design/design-section";
import { BrokenSeam } from "@/components/illustration/broken-seam";
import { DustPays } from "@/components/illustration/dust-pays";
import { HeroStage } from "@/components/illustration/hero-stage";
import { NoSol } from "@/components/illustration/no-sol";
import { PreviewLens } from "@/components/illustration/preview-lens";
import { ShareFan } from "@/components/illustration/share-fan";
import { SpotBill } from "@/components/illustration/spot-bill";
import { SpotSettle } from "@/components/illustration/spot-settle";
import { SpotTokens } from "@/components/illustration/spot-tokens";
import { VerifiedSeal } from "@/components/illustration/verified-seal";
import { WalletScan } from "@/components/illustration/wallet-scan";
import { DESIGN_COPY } from "@/lib/design/copy";

const ITEMS = [
    { key: "hero", node: <HeroStage />, stage: true },
    { key: "share", node: <ShareFan />, stage: false },
    { key: "scan", node: <WalletScan />, stage: false },
    { key: "dust", node: <DustPays />, stage: false },
    { key: "nosol", node: <NoSol />, stage: false },
    { key: "verified", node: <VerifiedSeal />, stage: false },
    { key: "preview", node: <PreviewLens />, stage: false },
    { key: "broken", node: <BrokenSeam />, stage: false },
    { key: "spot-bill", node: <SpotBill />, stage: false },
    { key: "spot-tokens", node: <SpotTokens />, stage: false },
    { key: "spot-settle", node: <SpotSettle />, stage: false },
    { key: "dust-stage", node: <DustPays stage />, stage: true },
] as const;

export function DesignIllustrations() {
    const copy = DESIGN_COPY.sections.illustrations;
    return (
        <DesignSection id="illustrations" title={copy.title} note={copy.note}>
            <div className="grid gap-(--gaps-xl) md:grid-cols-2 xl:grid-cols-3">
                {ITEMS.map((item) => (
                    <figure
                        key={item.key}
                        data-ill={item.key}
                        className={
                            item.stage
                                ? "rounded-card bg-stage p-(--paddings-lg)"
                                : "rounded-card border-border bg-card border p-(--paddings-lg)"
                        }
                    >
                        {item.node}
                    </figure>
                ))}
            </div>
        </DesignSection>
    );
}
