"use server";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/constants";

export const signOut = async (): Promise<void> => {
    (await cookies()).delete(SESSION_COOKIE);
};
