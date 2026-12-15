"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { BillNotice } from "@/components/sections/bill-notice";

type LoadRetryProps = { title: string; body: string; action: string; className?: string };

export function LoadRetry({ title, body, action, className }: LoadRetryProps) {
    const router = useRouter();
    const [, startRefresh] = useTransition();
    return (
        <div className={className}>
            <BillNotice title={title} body={body} action={action} onAction={() => startRefresh(() => router.refresh())} />
        </div>
    );
}
