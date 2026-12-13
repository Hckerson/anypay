import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { isSolanaAddress } from "@/lib/pay/address";
import { ADDRESS_PARAM } from "@/lib/preview/constants";
import { rememberAddress } from "@/lib/preview/recent-store";

export const usePreviewAddress = (initial: string | null) => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const raw = params.get(ADDRESS_PARAM) ?? initial;
    const address = raw && isSolanaAddress(raw) ? raw.trim() : null;

    const open = useCallback(
        (next: string): boolean => {
            const value = next.trim();
            if (!isSolanaAddress(value)) return false;
            rememberAddress(value);
            const query = new URLSearchParams(params.toString());
            query.set(ADDRESS_PARAM, value);
            router.replace(`${pathname}?${query.toString()}`, { scroll: false });
            return true;
        },
        [params, pathname, router],
    );

    return { address, invalidParam: Boolean(raw) && !address, open };
};
