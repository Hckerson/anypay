import "server-only";
import { previewSamples } from "@/lib/data/preview";
import { loadInvoiceSeed } from "@/lib/invoice/server";
import { isSolanaAddress } from "@/lib/pay/address";
import type { PreviewSeed } from "@/lib/types/preview";
import { samplesOn } from "@/lib/utils/samples";

export const loadPreviewSeed = (address: string | null): PreviewSeed | null =>
    samplesOn() ? previewSamples(address && isSolanaAddress(address) ? address : null, loadInvoiceSeed()?.fx ?? null) : null;
