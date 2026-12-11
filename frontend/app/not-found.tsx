import type { Metadata } from "next";
import Link from "next/link";
import { StatusScreen } from "@/components/common/status-screen";
import { HOME_ROUTE } from "@/lib/constants";
import { STATUS_ACTION_CLASS } from "@/lib/site/classes";
import {
    HOME_LABEL,
    NOT_FOUND_BODY,
    NOT_FOUND_TITLE,
} from "@/lib/site/constants";

export const metadata: Metadata = { title: NOT_FOUND_TITLE };

export default function NotFound() {
    return (
        <StatusScreen
            title={NOT_FOUND_TITLE}
            body={NOT_FOUND_BODY}
            action={
                <Link href={HOME_ROUTE} className={STATUS_ACTION_CLASS}>
                    {HOME_LABEL}
                </Link>
            }
        />
    );
}
