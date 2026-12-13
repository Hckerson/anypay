import type { ReactNode } from "react";
import { RECEIPT_LABEL } from "@/lib/ui/receipt";
import { cn } from "@/lib/utils/cn";

type ReceiptPartyProps = { title: string; name: ReactNode; nameClassName?: string; children?: ReactNode };

export function ReceiptParty({ title, name, nameClassName, children }: ReceiptPartyProps) {
    return (
        <div className="min-w-0">
            <p className={RECEIPT_LABEL}>{title}</p>
            <p className={cn("mt-1 truncate text-base font-medium text-foreground print:text-print-ink", nameClassName)}>{name}</p>
            {children}
        </div>
    );
}
