import { afterEach, describe, expect, it, vi } from "vitest";
import { authIsOff, localSession } from "@/lib/utils/local-session";

afterEach(() => {
    vi.unstubAllEnvs();
});

describe("local session", () => {
    it("keeps auth on in production", () => {
        vi.stubEnv("NODE_ENV", "production");
        expect(authIsOff()).toBe(false);
    });

    it("keeps auth on in tests", () => {
        vi.stubEnv("NODE_ENV", "test");
        expect(authIsOff()).toBe(false);
    });

    it("turns auth off only for next dev", () => {
        vi.stubEnv("NODE_ENV", "development");
        expect(authIsOff()).toBe(true);
    });

    it("signs the local visitor in as an admin by default", () => {
        expect(localSession().role).toBe("ADMIN");
    });

    it("lets the local role be switched to a regular user", () => {
        vi.stubEnv("LOCAL_SESSION_ROLE", "USER");
        expect(localSession().role).toBe("USER");
    });

    it("ignores a role that does not exist", () => {
        vi.stubEnv("LOCAL_SESSION_ROLE", "ROOT");
        expect(localSession().role).toBe("ADMIN");
    });
});
