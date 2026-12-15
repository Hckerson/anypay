import { describe, expect, it } from "vitest";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { SETTINGS_SAMPLE_USER } from "@/lib/data/settings";
import { EMAIL_INVALID, NAME_REQUIRED } from "@/lib/settings/constants";
import { PROFILE_COPY, PROFILE_ERRORS } from "@/lib/settings/profile-copy";
import {
    changedKeysOf,
    errorCountOf,
    errorsOf,
    FIELD_SECTION,
    firstErrorFieldOf,
    localPrefsOf,
    pageAddressOf,
    profileInputOf,
    profileValuesOf,
    unsetLineOf,
    usernameFrom,
    withoutError,
} from "@/lib/settings/profile-form";
import { DEFAULT_PREFS } from "@/lib/settings/region";

const USER: UserResponseDto = SETTINGS_SAMPLE_USER;

const VALUES = profileValuesOf(USER, DEFAULT_PREFS);

describe("profile values", () => {
    it("reads server fields from the user and the rest from browser prefs", () => {
        expect(VALUES).toMatchObject({ name: USER.fullName, email: USER.email, phone: "", username: "amara-okafor", timeFormat: "24h" });
        expect(profileValuesOf(USER, { ...DEFAULT_PREFS, username: "ada", title: "Owner" })).toMatchObject({ username: "ada", title: "Owner" });
    });

    it("sends only the UpdateUserDto fields, never role or status", () => {
        expect(Object.keys(profileInputOf({ ...VALUES, name: " Amara " }))).toEqual(["fullName", "email", "phoneNumber", "bio"]);
        expect(profileInputOf({ ...VALUES, name: " Amara " }).fullName).toBe("Amara");
        expect(Object.keys(localPrefsOf(VALUES)).sort()).toEqual(Object.keys(DEFAULT_PREFS).sort());
    });

    it("derives a username that fits the pattern", () => {
        expect(usernameFrom("Ada.Lovelace+x@example.com")).toBe("ada-lovelace-x");
    });
});

describe("validation", () => {
    it("passes the sample profile", () => {
        expect(errorsOf(VALUES)).toEqual({});
    });

    it("names each bad field in source order and counts them", () => {
        const errors = errorsOf({ ...VALUES, name: " ", username: "A", email: "nope", phone: "12" });
        expect(errors).toEqual({ name: NAME_REQUIRED, username: PROFILE_ERRORS.username, email: EMAIL_INVALID, phone: PROFILE_ERRORS.phone });
        expect(firstErrorFieldOf(errors)).toBe("name");
        expect(errorCountOf(errors)).toBe(4);
        expect(FIELD_SECTION[firstErrorFieldOf(withoutError(errors, "name")) ?? "name"]).toBe("profile");
        expect(FIELD_SECTION.email).toBe("contact");
    });

    it("asks for a missing email and accepts an empty phone", () => {
        expect(errorsOf({ ...VALUES, email: "", phone: "" })).toEqual({ email: PROFILE_ERRORS.emailMissing });
        expect(errorsOf({ ...VALUES, phone: "+234 803 555 0142" })).toEqual({});
    });

    it("lets a wallet account leave email blank, and leaves it out of the update", () => {
        expect(errorsOf({ ...VALUES, email: "" }, false)).toEqual({});
        expect(errorsOf({ ...VALUES, email: "nope" }, false)).toEqual({ email: EMAIL_INVALID });
        expect(profileInputOf({ ...VALUES, email: " " }).email).toBeUndefined();
    });
});

describe("lines", () => {
    it("states unset optional fields as not set", () => {
        expect(unsetLineOf("", "Optional")).toBe(`${PROFILE_COPY.notSet}. Optional`);
        expect(unsetLineOf("+234", "Optional")).toBe("Optional");
    });

    it("shows the page address with a placeholder handle", () => {
        expect(pageAddressOf("")).toMatch(/\/your-name$/);
        expect(pageAddressOf("ada")).toMatch(/\/ada$/);
    });

    it("lists only the keys that changed", () => {
        expect(changedKeysOf(VALUES, { ...VALUES, title: "Owner", showEmail: false })).toEqual(["title", "showEmail"]);
    });
});
