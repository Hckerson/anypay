import { Alert02Icon, AlertDiamondIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import type { QrIssue } from "@/lib/types";
import { QR_SHARE_FIX, QR_SHARE_FIX_TONE, QR_SHARE_ISSUE_TONE } from "@/lib/ui/qr-share";
import { cn } from "@/lib/utils/cn";

export function QrShareIssues({ issues, onFix }: { issues: QrIssue[]; onFix: (value: string) => void }) {
    return (
        <ul aria-live="polite" className="m-0 grid w-full list-none gap-1.5 p-0 text-caption empty:hidden">
            {issues.map((issue) => (
                <li key={issue.id} className={cn("flex gap-1.5", QR_SHARE_ISSUE_TONE[issue.tone])}>
                    <span className="flex h-6 shrink-0 items-center">
                        <HugeiconsIcon icon={issue.tone === "danger" ? AlertDiamondIcon : Alert02Icon} strokeWidth={1.8} aria-hidden className="size-3.5" />
                    </span>
                    <span className="flex min-w-0 flex-wrap items-center gap-x-2">
                        <span className="py-1">{issue.message}</span>
                        {issue.fix ? (
                            <Button
                                variant="outline"
                                size="xs"
                                className={cn(QR_SHARE_FIX, QR_SHARE_FIX_TONE[issue.tone])}
                                onClick={() => issue.fix && onFix(issue.fix.value)}
                            >
                                {issue.fix.label}
                            </Button>
                        ) : null}
                    </span>
                </li>
            ))}
        </ul>
    );
}
