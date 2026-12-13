import "server-only";
import { previewSamples } from "@/lib/data/preview";
import { isSolanaAddress } from "@/lib/pay/address";
import type { PreviewSeed } from "@/lib/types/preview";
import { samplesOn } from "@/lib/utils/samples";

export const loadPreviewSeed = (address: string | null): PreviewSeed | null =>
    samplesOn() && address && isSolanaAddress(address) ? previewSamples(address) : null;
