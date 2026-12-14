import Link from "next/link";
import { Lockup } from "@/components/brand/lockup";
import { HOME_ROUTE } from "@/lib/constants";
import { INVOICE_COPY } from "@/lib/invoice/constants";

export function BrandRow() {
    return (
        <div className="flex min-h-touch-min items-center">
            <Link
                href={HOME_ROUTE}
                aria-label={INVOICE_COPY.homeLabel}
                className="inline-flex min-h-target-min items-center rounded-ndeko-md outline-none focus-visible:ring-3 focus-visible:ring-focus pointer-coarse:min-h-touch-min"
            >
                <Lockup markClassName="size-6" className="text-base font-semibold" />
            </Link>
        </div>
    );
}
