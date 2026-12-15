import { NextResponse, type NextRequest } from "next/server";
import {
    AUTH_ROUTE_PREFIX,
    DASHBOARD_ROUTE,
    HOME_ROUTE,
    PROTECTED_ROUTE_PREFIXES,
    SESSION_COOKIE,
} from "@/lib/constants";
import { billReadFails } from "@/lib/bill-outage";
import { authIsOff } from "@/lib/utils/local-session";
import { verifySessionToken } from "@/lib/utils/verify-session-token";

const covers = (pathname: string, prefix: string) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`);

const wantsDocument = (request: NextRequest) =>
    request.method === "GET" && (request.headers.get("accept") ?? "").includes("text/html");

export const proxy = async (request: NextRequest) => {
    if (wantsDocument(request) && (await billReadFails(request.nextUrl.pathname))) {
        return NextResponse.rewrite(request.nextUrl, { status: 503 });
    }
    if (authIsOff()) return NextResponse.next();
    const { pathname } = request.nextUrl;
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? await verifySessionToken(token) : null;

    if (session && covers(pathname, AUTH_ROUTE_PREFIX)) {
        return NextResponse.redirect(new URL(DASHBOARD_ROUTE, request.url));
    }

    if (
        !session &&
        PROTECTED_ROUTE_PREFIXES.some((prefix) => covers(pathname, prefix))
    ) {
        const redirect = NextResponse.redirect(new URL(HOME_ROUTE, request.url));
        if (token) redirect.cookies.delete(SESSION_COOKIE);
        return redirect;
    }

    return NextResponse.next();
};

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
