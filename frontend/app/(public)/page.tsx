import { InvoiceCreate } from "@/components/sections/invoice-create";
import { LandingFacts } from "@/components/landing/landing-facts";
import { LandingFeatures } from "@/components/landing/landing-features";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingHow } from "@/components/landing/landing-how";
import { LandingSafety } from "@/components/landing/landing-safety";
import { LandingVerified } from "@/components/landing/landing-verified";
import { getHealth } from "@/lib/invoice/server";
import { LANDING_IDS } from "@/lib/landing/copy";

export default async function InvoicePage() {
    const health = await getHealth();
    return (
        <div className="relative isolate">
            <LandingHeader />
            <LandingHero />
            <LandingHow />
            <LandingSafety />
            <LandingFeatures />
            <LandingVerified />
            <LandingFacts />
            <section
                id={LANDING_IDS.create}
                className="mx-auto w-full max-w-xl scroll-mt-16 px-(--paddings-md) py-(--margins-section-lg)"
            >
                <InvoiceCreate health={health} />
            </section>
        </div>
    );
}
