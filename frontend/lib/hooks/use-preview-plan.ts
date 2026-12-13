import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { PreviewPlanRequestDto } from "@/lib/contract/schemas";
import { payKeys } from "@/lib/pay/query-keys";

export const usePreviewPlan = (input: PreviewPlanRequestDto | null) =>
    useQuery({
        queryKey: input ? payKeys.previewPlan(input) : ["pay", "preview-plan", "idle"],
        queryFn: input ? async () => (await query.post(routes.planPreview(), input)).data : skipToken,
        staleTime: Infinity,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
