import Link from "next/link";
import StatusPage from "@/components/patterns/status-page";
import { Button } from "@/components/ui/button";
import { HOME_ROUTE } from "@/lib/constants";
import {
    HOME_LABEL,
    NOT_FOUND_BODY,
    NOT_FOUND_TITLE,
} from "@/lib/site/constants";

export const metadata = { title: NOT_FOUND_TITLE };

export default function NotFound() {
    return (
        <StatusPage title={NOT_FOUND_TITLE} body={NOT_FOUND_BODY}>
            <Button nativeButton={false} render={<Link href={HOME_ROUTE} />}>
                {HOME_LABEL}
            </Button>
        </StatusPage>
    );
}
