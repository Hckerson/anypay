import type { FxResponseDto, HealthResponseDto, InvoiceResponseDto, ShareLinksResponseDto } from "@/lib/contract/schemas";

export type InvoiceSeed = {
    health: HealthResponseDto;
    fx: FxResponseDto;
    invoice: InvoiceResponseDto;
    links: ShareLinksResponseDto;
};
