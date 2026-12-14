import type { Metadata } from "next";
import { SignInForm } from "@/components/sections/sign-in-form";
import { AUTH_PAGE_VARIANT, EMAIL_PARAM, NEXT_PARAM, SIGN_IN_DESCRIPTION, SIGN_IN_LABEL } from "@/lib/auth/constants";
import { firstParam } from "@/lib/auth/links";
import { AUTH_PAGE, AUTH_PAGE_WIDTH } from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: SIGN_IN_LABEL, description: SIGN_IN_DESCRIPTION };

type LoginPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LoginPage({ searchParams }: LoginPageProps) {
    const params = await searchParams;
    return (
        <div className={cn(AUTH_PAGE, AUTH_PAGE_WIDTH.signIn[AUTH_PAGE_VARIANT])}>
            <SignInForm variant={AUTH_PAGE_VARIANT} next={firstParam(params[NEXT_PARAM])} email={firstParam(params[EMAIL_PARAM])} />
        </div>
    );
}
