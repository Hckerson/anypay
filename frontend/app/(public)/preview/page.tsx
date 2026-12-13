import type { Metadata } from "next";
import { PreviewView } from "@/components/sections/preview-view";
import { PREVIEW_COPY } from "@/lib/pay/picker-constants";
import { ADDRESS_PARAM } from "@/lib/preview/constants";
import { PREVIEW_METADATA } from "@/lib/preview/copy";
import { loadPreviewSeed } from "@/lib/preview/server";

type PreviewPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: PREVIEW_METADATA.title, description: PREVIEW_METADATA.description };

export default async function PreviewPage({ searchParams }: PreviewPageProps) {
    const query = await searchParams;
    const raw = query[ADDRESS_PARAM];
    const address = typeof raw === "string" ? raw : null;
    return (
        <div className="mx-auto w-full max-w-page px-(--paddings-md) py-(--margins-section-sm) md:px-(--paddings-lg)">
            <PreviewView initialAddress={address} seed={loadPreviewSeed(address)} title={PREVIEW_COPY.title} />
        </div>
    );
}
