import { beforeEach, describe, expect, it, vi } from "vitest";
import { LOCAL_SESSION_IDENTITY } from "@/lib/auth/constants";
import { SETTINGS_SAMPLE_USER } from "@/lib/data/settings";
import { SETTINGS_SIGN_IN_AGAIN } from "@/lib/settings/routes";
import { loadSettingsUser } from "@/lib/settings/server";
import { getCurrentUser } from "@/lib/utils/current-user";
import { samplesOn } from "@/lib/utils/samples";
import { getSession } from "@/lib/utils/session";

vi.mock("@/lib/utils/session", () => ({ getSession: vi.fn() }));
vi.mock("@/lib/utils/current-user", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/lib/utils/samples", () => ({ samplesOn: vi.fn() }));
vi.mock("next/navigation", () => ({
    redirect: (to: string) => {
        throw new Error(`redirect:${to}`);
    },
}));

const REAL = { ...SETTINGS_SAMPLE_USER, id: "usr_1", fullName: "Real Person" };

beforeEach(() => {
    vi.mocked(samplesOn).mockReturnValue(false);
    vi.mocked(getSession).mockResolvedValue({ sub: "usr_1", role: "USER" } as never);
    vi.mocked(getCurrentUser).mockResolvedValue({ ok: true, data: REAL });
});

describe("loadSettingsUser", () => {
    it("returns the signed-in user", async () => {
        expect(await loadSettingsUser()).toBe(REAL);
    });

    it("sends an expired session to sign in with next", async () => {
        vi.mocked(getCurrentUser).mockResolvedValue({ ok: false, status: 401, message: "x" });
        await expect(loadSettingsUser()).rejects.toThrow(`redirect:${SETTINGS_SIGN_IN_AGAIN}`);
    });

    it("throws to the error boundary when the backend fails outside development", async () => {
        vi.mocked(getCurrentUser).mockResolvedValue({ ok: false, status: 503, message: "down" });
        await expect(loadSettingsUser()).rejects.toThrow("down");
    });

    it("serves the sample user in development for the stand-in session or a failed read", async () => {
        vi.mocked(samplesOn).mockReturnValue(true);
        vi.mocked(getCurrentUser).mockResolvedValue({ ok: false, status: 503, message: "down" });
        expect(await loadSettingsUser()).toMatchObject({ id: SETTINGS_SAMPLE_USER.id, role: "USER" });
        vi.mocked(getSession).mockResolvedValue({ sub: LOCAL_SESSION_IDENTITY.sub, role: "ADMIN" } as never);
        expect(await loadSettingsUser()).toMatchObject({ id: SETTINGS_SAMPLE_USER.id, role: "ADMIN" });
    });
});
