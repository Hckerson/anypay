import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const ROW =
    /^\|\s*`([^`]+)`\s*\|[^|]*\|\s*`(chosen|proposed|platform|unaudited|replace|rejected)`\s*\|/gm;
const INSTALLABLE = new Set(["chosen", "platform", "unaudited", "replace"]);

const manifest = JSON.parse(
    readFileSync(join(ROOT, "package.json"), "utf8"),
) as Record<string, Record<string, string> | undefined>;

const installed = Object.keys({
    ...manifest.dependencies,
    ...manifest.devDependencies,
});

const record = new Map(
    [...readFileSync(join(ROOT, "docs", "stack.md"), "utf8").matchAll(ROW)].map(
        ([, name, status]) => [name, status],
    ),
);

describe("stack record", () => {
    it("records every installed package in docs/stack.md", () => {
        expect(installed.filter((name) => !record.has(name))).toEqual([]);
    });

    it("installs no package that is only proposed", () => {
        expect(
            installed.filter(
                (name) => !INSTALLABLE.has(record.get(name) ?? "chosen"),
            ),
        ).toEqual([]);
    });
});
