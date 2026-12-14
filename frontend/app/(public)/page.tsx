import { InvoiceCreate } from "@/components/sections/invoice-create";
import { InvoicePromise } from "@/components/sections/invoice-promise";
import { getHealth } from "@/lib/invoice/server";

export default async function InvoicePage() {
    const health = await getHealth();
    return (
        <div className="mx-auto grid w-full max-w-page grid-cols-[minmax(0,1fr)] gap-(--gaps-xl) px-(--paddings-md) py-(--margins-section-sm) md:px-(--paddings-lg) lg:grid-cols-[minmax(0,1fr)_32rem] lg:items-start lg:gap-(--margins-section-md) lg:py-(--margins-section-md)">
            <InvoicePromise />
            <InvoiceCreate health={health} />
        </div>
    );
}
