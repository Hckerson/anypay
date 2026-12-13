import { Attribution } from "@/components/features/attribution";
import { KitSection } from "@/components/features/kit-section";
import { KitSpecimen } from "@/components/features/kit-specimen";
import { DashboardAccountMenu } from "@/components/layout/dashboard-account-menu";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { KitPalette } from "@/components/sections/kit-palette";
import { KIT_USER, KIT_USER_COUNT } from "@/lib/data/kit";
import { KIT_SECTIONS, KIT_SPECIMENS, KIT_STATES } from "@/lib/kit/constants";

export function KitChrome() {
    const { header, footer, frame, palette, account, attribution } = KIT_SPECIMENS;
    return (
        <KitSection title={KIT_SECTIONS.chrome}>
            <KitSpecimen name={header.name} source={header.source}>
                <p className="text-sm text-text-secondary">{KIT_STATES.framedAbove}</p>
            </KitSpecimen>
            <KitSpecimen name={frame.name} source={frame.source} className="block" wide>
                <div className="overflow-hidden rounded-lg border border-border">
                    <DashboardHeader name={KIT_USER.name} email={KIT_USER.email} role="ADMIN" userCount={KIT_USER_COUNT} />
                </div>
            </KitSpecimen>
            <KitSpecimen name={account.name} source={account.source}>
                <DashboardAccountMenu name={KIT_USER.name} email={KIT_USER.email} />
            </KitSpecimen>
            <KitSpecimen name={palette.name} source={palette.source}>
                <KitPalette />
            </KitSpecimen>
            <KitSpecimen name={attribution.name} source={attribution.source}>
                <Attribution source="coingecko" />
                <Attribution source="geckoterminal" />
            </KitSpecimen>
            <KitSpecimen name={footer.name} source={footer.source}>
                <p className="text-sm text-text-secondary">{KIT_STATES.framedBelow}</p>
            </KitSpecimen>
        </KitSection>
    );
}
