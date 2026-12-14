import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { USERS_DETAIL_PARAM } from "@/lib/users/constants";

export const useUsersNav = () => {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const [pending, startTransition] = useTransition();

    const go = useCallback(
        (href: string, mode: "push" | "replace" = "push") =>
            startTransition(() => router[mode](href, { scroll: false })),
        [router],
    );

    const detailId = params.get(USERS_DETAIL_PARAM);

    const setDetail = useCallback(
        (id: string | null) => {
            const next = new URLSearchParams(params.toString());
            if (id) next.set(USERS_DETAIL_PARAM, id);
            else next.delete(USERS_DETAIL_PARAM);
            const search = next.toString();
            window.history[id ? "pushState" : "replaceState"](null, "", search ? `${pathname}?${search}` : pathname);
        },
        [params, pathname],
    );

    return { go, pending, detailId, setDetail };
};
