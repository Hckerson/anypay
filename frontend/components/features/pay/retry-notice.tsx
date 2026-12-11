"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type RetryNoticeProps = {
    tone: "error" | "warning";
    title: string;
    retryLabel: string;
    onRetry: () => void;
    retrying?: boolean;
};

export function RetryNotice({
    tone,
    title,
    retryLabel,
    onRetry,
    retrying = false,
}: RetryNoticeProps) {
    return (
        <Alert tone={tone}>
            <Alert.Icon />
            <Alert.Title>{title}</Alert.Title>
            <Alert.Actions>
                <Button
                    size="sm"
                    emphasis="outline"
                    tone="neutral"
                    loading={retrying}
                    onClick={onRetry}
                >
                    {retryLabel}
                </Button>
            </Alert.Actions>
        </Alert>
    );
}
