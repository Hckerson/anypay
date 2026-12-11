import type { UseQueryResult } from "@tanstack/react-query";
import { SafetyBadge } from "@/components/features/pay/safety-badge";
import { SafetyReasons } from "@/components/features/pay/safety-reasons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { TokenSafetyResponseDto } from "@/lib/contract/schemas";
import { PREVIEW_COPY, SAFETY_STATE_LABEL } from "@/lib/pay/picker-constants";

type PreviewSafetyCellProps = {
    result: UseQueryResult<TokenSafetyResponseDto>;
    requested: boolean;
    label: string;
    onCheck: () => void;
};

export function PreviewSafetyCell({
    result,
    requested,
    label,
    onCheck,
}: PreviewSafetyCellProps) {
    if (result.data) {
        return (
            <span className="flex flex-col items-start gap-(--gaps-xs)">
                <SafetyBadge level={result.data.level} size="sm" />
                <SafetyReasons reasons={result.data.reasons} />
            </span>
        );
    }

    if (result.isError) {
        return (
            <span className="flex flex-wrap items-center gap-(--gaps-xs)">
                <Badge variant="neutral" size="sm">
                    {SAFETY_STATE_LABEL.failed}
                </Badge>
                <Button
                    size="sm"
                    emphasis="quiet"
                    tone="neutral"
                    loading={result.isFetching}
                    onClick={() => void result.refetch()}
                >
                    {PREVIEW_COPY.retryCheck}
                    <span className="sr-only">{` ${label}`}</span>
                </Button>
            </span>
        );
    }

    if (requested || result.isFetching) {
        return (
            <Badge variant="neutral" size="sm" aria-busy="true">
                <Spinner size="sm" />
                {SAFETY_STATE_LABEL.checking}
            </Badge>
        );
    }

    return (
        <span className="flex flex-wrap items-center gap-(--gaps-xs)">
            <Badge variant="neutral" size="sm">
                {SAFETY_STATE_LABEL.unchecked}
            </Badge>
            <Button size="sm" emphasis="quiet" tone="neutral" onClick={onCheck}>
                {PREVIEW_COPY.check}
                <span className="sr-only">{` ${label}`}</span>
            </Button>
        </span>
    );
}
