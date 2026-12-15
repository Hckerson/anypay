import type { Metadata } from "next";
import { LandingClose } from "@/components/landing/landing-close";
import { LandingConduit } from "@/components/landing/landing-conduit";
import { LandingReveal } from "@/components/landing/landing-reveal";
import { LandingCreate } from "@/components/landing/landing-create";
import { LandingFacts } from "@/components/landing/landing-facts";
import { LandingFeatures } from "@/components/landing/landing-features";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingHow } from "@/components/landing/landing-how";
import { LandingPreview } from "@/components/landing/landing-preview";
import { LandingSafety } from "@/components/landing/landing-safety";
import { LandingVerified } from "@/components/landing/landing-verified";
import { HOME_ROUTE } from "@/lib/constants";
import { getHealth, loadInvoiceSeed } from "@/lib/invoice/server";

export const metadata: Metadata = { alternates: { canonical: HOME_ROUTE } };

export default async function InvoicePage() {
    const health = await getHealth();
    return (
        <div className="relative isolate">
            <LandingConduit />
            <LandingReveal />
            <LandingHeader />
            <LandingHero />
            <LandingHow />
            <LandingSafety />
            <LandingFeatures />
            <LandingVerified />
            <LandingFacts />
            <LandingCreate health={health} seed={loadInvoiceSeed()} />
            <LandingPreview />
            <LandingClose />
        </div>
    );
}
