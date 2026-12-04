import { DASHBOARD_ROUTE } from "@/lib/constants";

export const safeNext = (value: unknown): string =>
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/\\")
        ? value
        : DASHBOARD_ROUTE;
