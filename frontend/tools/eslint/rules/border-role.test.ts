import { RuleTester } from "@typescript-eslint/rule-tester";
import { afterAll, describe, expect, it } from "vitest";
import { borderRole, toBorderRole } from "./border-role";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } });

describe("toBorderRole", () => {
    it("maps a resting alpha edge and drops its dark twin", () => {
        expect(toBorderRole("rounded-card border border-foreground/8 dark:border-foreground/6 p-4").text).toBe("rounded-card border border-border p-4");
    });
    it("maps the solid control edge and faded role edges", () => {
        expect(toBorderRole("ring-1 ring-inset ring-border-dark").text).toBe("ring-1 ring-inset ring-border");
        expect(toBorderRole("border-t border-border/50").text).toBe("border-t border-border");
        expect(toBorderRole("border-transparent dark:border-border/10").text).toBe("border-transparent dark:border-border");
    });
    it("keeps state edges", () => {
        const classes = "border-border hover:border-foreground/16 focus-visible:border-primary hover:border-border-dark";
        expect(toBorderRole(classes)).toEqual({ text: classes, changed: false, strong: [] });
    });
    it("reports strong resting alphas without rewriting them", () => {
        expect(toBorderRole("border border-text/25")).toEqual({ text: "border border-text/25", changed: false, strong: ["border-text/25"] });
    });
    it("keeps surrounding whitespace inside template parts", () => {
        expect(toBorderRole(" border-foreground/8 ").text).toBe(" border-border ");
    });
});

ruleTester.run("border-role", borderRole, {
    valid: [
        { name: "the border role", code: `const a = "border border-border";` },
        { name: "a hover emphasis", code: `const a = "hover:border-foreground/16";` },
    ],
    invalid: [
        {
            name: "a string literal",
            code: `const a = "border border-foreground/8 dark:border-foreground/6";`,
            output: `const a = "border border-border";`,
            errors: [{ messageId: "alphaEdge" }],
        },
        {
            name: "a template part",
            code: "const a = `divide-y divide-foreground/8 ${b}`;",
            output: "const a = `divide-y divide-border ${b}`;",
            errors: [{ messageId: "alphaEdge" }],
        },
        {
            name: "a strong resting edge",
            code: `const a = "border border-text/25";`,
            errors: [{ messageId: "strongAlphaEdge" }],
        },
    ],
});
