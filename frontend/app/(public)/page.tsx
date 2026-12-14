import { BrandRow } from "@/components/layout/brand-row";
import { InvoiceCreate } from "@/components/sections/invoice-create";
import { InvoiceHow } from "@/components/sections/invoice-how";
import { InvoicePromise } from "@/components/sections/invoice-promise";
import { getHealth } from "@/lib/invoice/server";

export default async function InvoicePage() {
    const health = await getHealth();
    return (
        <div className="relative isolate">
            <div aria-hidden="true" className="lit-field pointer-events-none absolute inset-x-0 top-0 -z-10 h-[30rem] lg:right-[38%] lg:h-[44rem]" />
            <div className="mx-auto flex w-full max-w-page flex-col gap-(--margins-section-sm) px-(--paddings-md) pt-(--paddings-md) pb-(--margins-section-md) md:px-(--paddings-lg) lg:gap-(--margins-section-md) lg:pb-(--margins-section-lg)">
                <BrandRow />
                <div className="grid grid-cols-[minmax(0,1fr)] gap-(--margins-section-md) [grid-template-areas:'promise'_'create'_'how'] lg:grid-cols-[minmax(0,1fr)_32rem] lg:grid-rows-[auto_1fr] lg:gap-x-(--margins-section-lg) lg:gap-y-(--margins-section-md) lg:[grid-template-areas:'promise_create'_'how_create']">
                    <div className="[grid-area:promise]">
                        <InvoicePromise />
                    </div>
                    <div className="[grid-area:create] lg:self-start">
                        <InvoiceCreate health={health} />
                    </div>
                    <div className="[grid-area:how] lg:self-start">
                        <InvoiceHow />
                    </div>
                </div>
            </div>
        </div>
    );
}
