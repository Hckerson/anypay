import type { Metadata } from "next";
import Link from "next/link";
import { StatusScreen } from "@/components/common/status-screen";
import { buttonVariants } from "@/components/ui/button-variants";
import { HOME_ROUTE } from "@/lib/constants";
import { RECEIPT_COPY, RECEIPT_METADATA } from "@/lib/receipt/constants";

export const metadata: Metadata = {
    title: RECEIPT_COPY.notFoundTitle,
    robots: RECEIPT_METADATA.robots,
};

export default function ReceiptNotFound() {
    return (
        <StatusScreen
            title={RECEIPT_COPY.notFoundTitle}
            body={RECEIPT_COPY.notFoundBody}
            action={
                <Link href={HOME_ROUTE} className={buttonVariants()}>
                    {RECEIPT_COPY.notFoundAction}
                </Link>
            }
        />
    );
}
