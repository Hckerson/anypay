import "server-only";
import { z } from "zod";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { readJson } from "@/lib/api-server";
import { authResponseDtoSchema } from "@/lib/contract/schemas";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/constants";
import { authIsOff, localSession } from "@/lib/utils/local-session";
import {
    verifySessionToken,
    type SessionPayload,
} from "@/lib/utils/verify-session-token";

const authEnvelopeSchema = z.object({
    data: authResponseDtoSchema.extend({ accessToken: z.string().min(1) }),
});

export const getSession = async (): Promise<SessionPayload | null> => {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    const verified = token ? await verifySessionToken(token) : null;
    return verified ?? (authIsOff() ? localSession() : null);
};

export const SESSION_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
} as const;

export const readSession = async (upstream: Response) => {
    const envelope = authEnvelopeSchema.safeParse(await readJson(upstream));
    return upstream.ok && envelope.success ? envelope.data.data : null;
};

export const startSession = async (
    upstream: Response,
): Promise<NextResponse | null> => {
    const session = await readSession(upstream);
    if (!session) return null;

    const response = NextResponse.json(
        { user: session.user },
        { status: upstream.status },
    );
    response.cookies.set(
        SESSION_COOKIE,
        session.accessToken,
        SESSION_COOKIE_OPTIONS,
    );
    return response;
};
