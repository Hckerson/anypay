import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KitBrand } from "@/components/sections/kit-brand";
import { KitBrief } from "@/components/sections/kit-brief";
import { KitChrome } from "@/components/sections/kit-chrome";
import { KitForm } from "@/components/sections/kit-form";
import { KitIntro } from "@/components/sections/kit-intro";
import { KitOverlay } from "@/components/sections/kit-overlay";
import { KIT_TITLE } from "@/lib/kit/constants";

export const metadata: Metadata = { title: KIT_TITLE, robots: { index: false, follow: false } };

export default function KitPage() {
    if (process.env.NODE_ENV === "production") notFound();
    return (
        <div className="mx-auto flex w-full max-w-page flex-col gap-(--margins-section-sm) px-(--paddings-md) py-(--margins-section-sm) md:px-(--paddings-lg)">
            <KitIntro />
            <KitBrief />
            <KitForm />
            <KitOverlay />
            <KitChrome />
            <KitBrand />
        </div>
    );
}
