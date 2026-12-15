import { starter } from "./tools/eslint";
import type { ConfigArray } from "typescript-eslint";
import nextTs from "eslint-config-next/typescript";
import nextVitals from "eslint-config-next/core-web-vitals";
import { defineConfig, globalIgnores } from "eslint/config";

const TRANSPORT_MODULE = "@/lib/api-client";
const MAX_FILE_LINES = 150;

const GENERATED = "lib/contract/**";
const VIEWS = ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}"];
const SOURCE = [...VIEWS, "lib/**/*.{ts,tsx}"];
const ROUTES = ["app/**/page.tsx"];
const COMPONENTS = ["components/**/*.tsx"];
const PRIMITIVES = ["components/ui/**/*.tsx"];
const PATTERNS = ["components/patterns/**/*.tsx"];
const TESTS = ["**/*.test.ts"];

type RestrictedPath = { name: string; importNames?: string[]; message: string };

type RestrictedImports = [
    "error",
    {
        paths: RestrictedPath[];
        patterns: { group: string[]; message: string }[];
    },
];

const ID_SOURCE =
    "IDs come from crypto.randomUUID(), the UUIDs the backend accepts; never uuid, nanoid or Date.now().";

const DATE_NOW =
    "CallExpression[callee.object.name='Date'][callee.property.name='now']";

const ID_SYNTAX = [
    `TemplateLiteral > ${DATE_NOW}`,
    `CallExpression[callee.name='String'] > ${DATE_NOW}`,
    `MemberExpression[property.name='toString'] > ${DATE_NOW}`,
    `Property[key.name=/^id$|Id$/] > ${DATE_NOW}`,
].map((selector) => ({ selector, message: ID_SOURCE }));

const classStrings = (pattern: string, message: string) => [
    { selector: `Literal[value=${pattern}]`, message },
    { selector: `TemplateElement[value.raw=${pattern}]`, message },
];

const UI_SYNTAX = [
    ...classStrings(
        "/(^|\\s|:)transition-all(\\s|$)/",
        `Name the transitioned properties and take duration and easing from tokens.`,
    ),
    ...classStrings(
        "/(^|\\s|:)duration-\\d+(\\s|$)/",
        `Durations come from motion tokens, never a literal duration class.`,
    ),
    ...classStrings(
        "/^(?!.*focus-visible:).*(^|\\s)focus:outline-none(\\s|$)/",
        `Removing the outline needs a designed focus-visible replacement.`,
    ),
    ...[
        "JSXAttribute[name.name='aria-expanded'][value=null]",
        "JSXAttribute[name.name='aria-expanded'] > Literal",
        "JSXAttribute[name.name='aria-expanded'] > JSXExpressionContainer > Literal",
    ].map((selector) => ({
        selector,
        message: `Bind aria-expanded to the open state; a literal value announces the wrong state.`,
    })),
    {
        selector:
            "CallExpression[callee.object.name='window'][callee.property.name=/^(confirm|alert|prompt)$/]",
        message: `Use the dialog primitive with a consequence-first confirm, not a browser dialog.`,
    },
];

const TOKENS = "styles/tokens.css";

const VIEW_SYNTAX = [
    ...classStrings(
        "/\\[[^\\]]*(#[0-9a-fA-F]{3,8}\\b|rgba?\\(|hsla?\\(|oklch\\(|oklab\\(|color-mix\\()/",
        `Colours come from ${TOKENS}; an arbitrary colour is a value nobody named.`,
    ),
    ...classStrings(
        "/(^|\\s|:)-?(p|px|py|ps|pe|pt|pr|pb|pl|m|mx|my|ms|me|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y)-\\[-?[0-9.]/",
        `Spacing comes from the scale in ${TOKENS}; an arbitrary value is off the scale.`,
    ),
    ...classStrings(
        "/(^|\\s|:)-?(text|leading|tracking)-\\[-?[0-9.]/",
        `Type sizes come from the type scale in ${TOKENS}; an arbitrary size is off the scale.`,
    ),
    ...[
        "Literal[value=/^#[0-9a-fA-F]{3,8}$/]",
        "Literal[value=/^(rgba?|hsla?|oklch|oklab)\\(/]",
    ].map((selector) => ({
        selector,
        message: `Colours come from ${TOKENS}, never a literal in a view.`,
    })),
    ...["JSXText[value=/—/]", "JSXAttribute > Literal[value=/—/]"].map(
        (selector) => ({
            selector,
            message: `No em dashes in visible copy.`,
        }),
    ),
];

const DATA_SYNTAX = [
    "Literal[value=/—/]",
    "TemplateElement[value.raw=/—/]",
].map((selector) => ({
    selector,
    message: `No em dashes in visible copy; seed data is copy.`,
}));

const DEEP_RELATIVE = {
    group: ["../*", "../**"],
    message:
        "Import through the '@/' alias. Deep-relative paths break when a file moves.",
};

const LIB_ABOVE_COMPONENTS = {
    group: ["@/components/*", "@/components/**"],
    message:
        "lib/ sits below components/. Move the shared type to lib/types or the value to lib/constants and import it from there.",
};

const PRIMITIVE_BASE = {
    group: [
        "radix-ui",
        "@radix-ui/*",
        "react-aria",
        "react-aria-components",
        "@react-aria/*",
    ],
    message:
        "Primitives are built on Base UI (@base-ui/react). Add them with the shadcn CLI.",
};

const ICON_SET = {
    group: [
        "lucide-react",
        "@phosphor-icons/*",
        "@hugeicons-pro/*",
        "@heroicons/*",
        "@remixicon/*",
        "iconoir-react",
        "react-icons",
        "react-icons/*",
        "@tabler/*",
    ],
    message:
        "Icons come from Hugeicons Free (@hugeicons/react + @hugeicons/core-free-icons, docs/stack.md). Tabler is banned (docs/source-ledger.md).",
};

const LEDGER_BANS = {
    group: [
        "@mingcute/react",
        "@mantine/*",
        "@park-ui/*",
        "@iconify-json/tabler",
        "@iconify-json/ri",
        "@iconify-json/mingcute",
        "@iconify-json/material-symbols",
        "@iconify-json/radix-icons",
        "@ark-ui/*",
        "@ariakit/*",
    ],
    message:
        "This source is permanently banned (docs/source-ledger.md). Pick another through ui-sources or stackcraft.",
};

const CLASS_JOIN = {
    group: ["clsx", "classnames"],
    message:
        "Join classes with cn from @/lib/utils/cn; it is tailwind-merge alone (docs/stack.md).",
};

const restrictedImports = (
    paths: RestrictedPath[] = [],
    patterns = [DEEP_RELATIVE],
): RestrictedImports => [
    "error",
    {
        paths: [
            { name: "uuid", message: ID_SOURCE },
            { name: "nanoid", message: ID_SOURCE },
            ...paths,
        ],
        patterns: [PRIMITIVE_BASE, ICON_SET, CLASS_JOIN, LEDGER_BANS, ...patterns],
    },
];

const starterConfig: ConfigArray = [
    {
        plugins: { starter },
    },
    {
        rules: { "starter/no-comments": "error" },
    },
    {
        files: SOURCE,
        rules: {
            "starter/api-access-boundary": "error",
            "starter/border-role": "error",
            "no-restricted-imports": restrictedImports(),
            "max-lines": [
                "error",
                {
                    max: MAX_FILE_LINES,
                    skipBlankLines: false,
                    skipComments: false,
                },
            ],
            "no-console": "error",
            "@typescript-eslint/no-explicit-any": "error",
            "no-restricted-syntax": ["error", ...ID_SYNTAX, ...UI_SYNTAX],
        },
    },
    {
        files: VIEWS,
        rules: {
            "starter/domain-types-in-lib": "error",
            "no-restricted-imports": restrictedImports([
                {
                    name: TRANSPORT_MODULE,
                    message:
                        "Components consume hooks. Import a use-<resource> hook from @/lib/hooks instead.",
                },
            ]),
        },
    },
    {
        files: VIEWS,
        rules: {
            "no-restricted-syntax": [
                "error",
                ...ID_SYNTAX,
                ...UI_SYNTAX,
                ...VIEW_SYNTAX,
            ],
        },
    },
    {
        files: ["lib/ui/**/*.ts"],
        rules: {
            "no-restricted-syntax": [
                "error",
                ...ID_SYNTAX,
                ...UI_SYNTAX,
                ...VIEW_SYNTAX,
            ],
        },
    },
    {
        files: ["lib/data/**/*.ts"],
        rules: {
            "no-restricted-syntax": [
                "error",
                ...ID_SYNTAX,
                ...UI_SYNTAX,
                ...DATA_SYNTAX,
            ],
        },
    },
    {
        files: ["lib/**/*.{ts,tsx}"],
        rules: {
            "no-restricted-imports": restrictedImports(
                [],
                [DEEP_RELATIVE, LIB_ABOVE_COMPONENTS],
            ),
        },
    },
    {
        files: COMPONENTS,
        rules: { "starter/one-component-per-file": "error" },
    },
    {
        files: [...PRIMITIVES, ...PATTERNS],
        rules: {
            "starter/one-component-per-file": ["error", { compound: true }],
        },
    },
    {
        files: ROUTES,
        rules: { "starter/page-composes-only": "error" },
    },
    {
        files: TESTS,
        rules: { "max-lines": "off" },
    },
];

const eslintConfig = [
    ...defineConfig([
        ...nextVitals,
        ...nextTs,
        globalIgnores([
            ".next/**",
            "out/**",
            "build/**",
            "next-env.d.ts",
            GENERATED,
        ]),
    ]),
    ...starterConfig,
];

export default eslintConfig;
