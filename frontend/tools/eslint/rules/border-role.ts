import { ESLintUtils, TSESTree } from "@typescript-eslint/utils";

type MessageIds = "alphaEdge" | "strongAlphaEdge";

const MAX_ROLE_ALPHA = 15;
const EDGE = "(border|ring|divide|outline)(-[xytrblse])?";
const REST_ALPHA = new RegExp(`^(dark:)?${EDGE}-(foreground|text|black|white)/(\\d+(?:\\.\\d+)?)$`);
const REST_DARK = new RegExp(`^(dark:)?${EDGE}-border-dark$`);
const FADED_ROLE = new RegExp(`^(dark:)?${EDGE}-border/\\d+(?:\\.\\d+)?$`);

export type BorderRoleResult = { text: string; changed: boolean; strong: string[] };

const roleOf = (utility: string, side: string | undefined) => `${utility}${side ?? ""}-border`;

const keyOf = (token: string): string | null => {
    const alpha = REST_ALPHA.exec(token);
    if (alpha) return alpha[1] ? null : `${alpha[2]}${alpha[3] ?? ""}`;
    const rest = REST_DARK.exec(token) ?? FADED_ROLE.exec(token);
    if (!rest) return null;
    return rest[1] ? null : `${rest[2]}${rest[3] ?? ""}`;
};

const nextOf = (token: string, bases: Set<string>, strong: string[]): string => {
    const alpha = REST_ALPHA.exec(token);
    if (alpha) {
        const [, dark, utility, side, , value] = alpha;
        if (Number(value) > MAX_ROLE_ALPHA) {
            strong.push(token);
            return token;
        }
        return dark && bases.has(`${utility}${side ?? ""}`) ? "" : roleOf(utility, side);
    }
    const rest = REST_DARK.exec(token) ?? FADED_ROLE.exec(token);
    return rest ? `${rest[1] ?? ""}${roleOf(rest[2], rest[3])}` : token;
};

export const toBorderRole = (classes: string): BorderRoleResult => {
    const lead = /^\s*/.exec(classes)?.[0] ?? "";
    const trail = classes.length > lead.length ? (/\s*$/.exec(classes)?.[0] ?? "") : "";
    const words = classes.trim().split(/\s+/).filter(Boolean);
    const bases = new Set(words.flatMap((word) => keyOf(word) ?? []));
    const strong: string[] = [];
    const seen = new Set<string>();
    let changed = false;
    const out = words.flatMap((word) => {
        const next = nextOf(word, bases, strong);
        if (next !== word) changed = true;
        if (next === "" || (next !== word && seen.has(next))) return [];
        seen.add(next);
        return [next];
    });
    return { text: changed ? lead + out.join(" ") + trail : classes, changed, strong };
};

export const borderRole = ESLintUtils.RuleCreator.withoutDocs<[], MessageIds>({
    meta: {
        type: "problem",
        fixable: "code",
        docs: { description: "Draw every resting edge with the border role so all borders match." },
        messages: {
            alphaEdge: "Use the border role (`border-border`, `ring-border`, `divide-border`) for resting edges.",
            strongAlphaEdge: "`{{token}}` is a hand-written resting edge. Use the border role, or move the emphasis to a state (hover:, focus-visible:, data-*).",
        },
        schema: [],
    },
    defaultOptions: [],
    create(context) {
        const { sourceCode } = context;
        const check = (node: TSESTree.Literal | TSESTree.TemplateElement, raw: string) => {
            const result = toBorderRole(raw);
            for (const token of result.strong) {
                context.report({ node, messageId: "strongAlphaEdge", data: { token } });
            }
            if (!result.changed) return;
            context.report({
                node,
                messageId: "alphaEdge",
                fix: (fixer) => {
                    const original = sourceCode.getText(node);
                    const at = original.indexOf(raw);
                    return fixer.replaceText(node, original.slice(0, at) + result.text + original.slice(at + raw.length));
                },
            });
        };
        return {
            Literal(node) {
                if (typeof node.value === "string") check(node, node.value);
            },
            TemplateElement(node) {
                check(node, node.value.raw);
            },
        };
    },
});
