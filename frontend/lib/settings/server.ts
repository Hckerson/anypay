import "server-only";
import { redirect } from "next/navigation";
import { LOCAL_SESSION_IDENTITY } from "@/lib/auth/constants";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { SETTINGS_SAMPLE_USER } from "@/lib/data/settings";
import { SETTINGS_SIGN_IN_AGAIN } from "@/lib/settings/routes";
import { getCurrentUser } from "@/lib/utils/current-user";
import { samplesOn } from "@/lib/utils/samples";
import { getSession } from "@/lib/utils/session";

export const loadSettingsUser = async (): Promise<UserResponseDto> => {
    const session = await getSession();
    if (!session) redirect(SETTINGS_SIGN_IN_AGAIN);
    const sample = { ...SETTINGS_SAMPLE_USER, role: session.role };
    if (samplesOn() && session.sub === LOCAL_SESSION_IDENTITY.sub) return sample;
    const me = await getCurrentUser();
    if (me.ok) return me.data;
    if (me.status === 401) redirect(SETTINGS_SIGN_IN_AGAIN);
    if (samplesOn()) return sample;
    throw new Error(me.message);
};
