import type { Metadata } from "next";
import { RegisterForm } from "@/components/sections/register-form";
import { AUTH_PAGE_VARIANT, REGISTER_DESCRIPTION, REGISTER_TITLE } from "@/lib/auth/constants";
import { AUTH_PAGE, AUTH_PAGE_WIDTH } from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: REGISTER_TITLE, description: REGISTER_DESCRIPTION };

export default function RegisterPage() {
    return (
        <div className={cn(AUTH_PAGE, AUTH_PAGE_WIDTH.signUp[AUTH_PAGE_VARIANT])}>
            <RegisterForm variant={AUTH_PAGE_VARIANT} />
        </div>
    );
}
