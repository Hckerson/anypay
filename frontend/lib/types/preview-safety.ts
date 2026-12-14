import type { SafetyLevel, TokenSafetyResponseDto } from "@/lib/contract/schemas";

export type RowSafety = {
    level: SafetyLevel | null;
    result: TokenSafetyResponseDto | undefined;
    requested: boolean;
    pending: boolean;
    failed: boolean;
};
