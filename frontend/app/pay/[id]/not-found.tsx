import type { Metadata } from "next";
import Link from "next/link";
import { StatusScreen } from "@/components/common/status-screen";
import { buttonVariants } from "@/components/ui/button-variants";
import { HOME_ROUTE } from "@/lib/constants";
import { BILL_NOT_FOUND } from "@/lib/pay/pay-copy";

export const metadata: Metadata = { title: BILL_NOT_FOUND.title };

export default function PayNotFound() {
    return (
        <StatusScreen
            title={BILL_NOT_FOUND.title}
            body={BILL_NOT_FOUND.body}
            action={
                <Link href={HOME_ROUTE} className={buttonVariants()}>
                    {BILL_NOT_FOUND.action}
                </Link>
            }
        />
    );
}
