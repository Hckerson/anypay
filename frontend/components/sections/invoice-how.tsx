import { INVOICE_COPY } from "@/lib/invoice/constants";

export function InvoiceHow() {
    return (
        <section aria-labelledby="invoice-how-title" className="flex flex-col gap-(--gaps-lg)">
            <h2 id="invoice-how-title" className="text-label text-text-secondary">
                {INVOICE_COPY.howTitle}
            </h2>
            <ol className="grid gap-(--gaps-xl) md:grid-cols-3 lg:grid-cols-1 lg:gap-(--gaps-lg)">
                {INVOICE_COPY.how.map((beat) => (
                    <li key={beat.title} className="flex flex-col gap-1.5 border-t border-border pt-(--paddings-md)">
                        <h3 className="text-h4 text-text">{beat.title}</h3>
                        <p className="max-w-[38ch] text-sm text-pretty text-text-secondary">{beat.line}</p>
                    </li>
                ))}
            </ol>
        </section>
    );
}
