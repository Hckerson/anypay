import type { Metadata } from "next";
import { PreviewView } from "@/components/sections/preview-view";
import { PREVIEW_ROUTE } from "@/lib/constants";
import { PREVIEW_COPY } from "@/lib/pay/picker-constants";
import { ADDRESS_PARAM } from "@/lib/preview/constants";
import { PREVIEW_METADATA } from "@/lib/preview/copy";
import { loadPreviewSeed } from "@/lib/preview/server";
import { getSession } from "@/lib/utils/session";

type PreviewPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = {
    title: PREVIEW_METADATA.title,
    description: PREVIEW_METADATA.description,
    alternates: { canonical: PREVIEW_ROUTE },
};

export default async function PreviewPage({ searchParams }: PreviewPageProps) {
    const query = await searchParams;
    const raw = query[ADDRESS_PARAM];
    const address = typeof raw === "string" ? raw : null;
    const session = await getSession();
    return (
        <div className="relative isolate">
            <div aria-hidden="true" className="lit-field pointer-events-none absolute inset-x-0 top-0 -z-10 h-[24rem] md:h-[28rem]" />
            <div className="mx-auto w-full max-w-page px-(--paddings-md) pt-(--margins-section-sm) pb-(--margins-section-md) md:px-(--paddings-lg) lg:pt-(--margins-section-md)">
                <PreviewView initialAddress={address} seed={loadPreviewSeed(address)} title={PREVIEW_COPY.title} signedIn={session !== null} />
            </div>
        </div>
    );
}
