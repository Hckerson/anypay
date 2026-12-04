import { useMutation } from "@tanstack/react-query";
import { signOut } from "@/lib/actions/sign-out";

export const useLogout = () =>
    useMutation({
        mutationFn: () => signOut(),
    });
