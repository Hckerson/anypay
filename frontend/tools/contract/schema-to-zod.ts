import type { JsonSchema } from "./openapi-document.ts";

const REF_PREFIX = "#/components/schemas/";

export const refName = (ref: string): string => ref.slice(REF_PREFIX.length);

export const schemaConstName = (name: string): string =>
    `${name[0].toLowerCase()}${name.slice(1)}Schema`;

const enumExpression = (values: (string | number)[]): string =>
    values.every((value) => typeof value === "string")
        ? `z.enum([${values.map((value) => JSON.stringify(value)).join(", ")}])`
        : `z.union([${values.map((value) => `z.literal(${JSON.stringify(value)})`).join(", ")}])`;

const allOfSoleMember = (schema: JsonSchema): JsonSchema | undefined =>
    schema.allOf?.length === 1 ? schema.allOf[0] : undefined;

export const zodExpression = (schema: JsonSchema): string => {
    const sole = allOfSoleMember(schema);
    if (sole) return zodExpression(sole);
    if (schema.$ref) return schemaConstName(refName(schema.$ref));
    if (schema.enum) return enumExpression(schema.enum);

    switch (schema.type) {
        case "string":
            return "z.string()";
        case "number":
        case "integer":
            return "z.number()";
        case "boolean":
            return "z.boolean()";
        case "array":
            return `z.array(${schema.items ? zodExpression(schema.items) : "z.unknown()"})`;
        case "object":
            return objectExpression(schema);
        default:
            return "z.unknown()";
    }
};

const objectExpression = (schema: JsonSchema): string => {
    const required = new Set(schema.required ?? []);
    const entries = Object.entries(schema.properties ?? {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([property, value]) => {
            const nullable = value.nullable ? ".nullable()" : "";
            const optional = required.has(property) ? "" : ".optional()";

            return `${JSON.stringify(property)}: ${zodExpression(value)}${nullable}${optional},`;
        });

    return `z.object({${entries.join("")}})`;
};

const PRIMITIVE_TYPES: Record<string, string> = {
    string: "string",
    number: "number",
    integer: "number",
    boolean: "boolean",
};

export const typeExpression = (schema: JsonSchema): string => {
    const sole = allOfSoleMember(schema);
    if (sole) return typeExpression(sole);
    if (schema.$ref) return refName(schema.$ref);

    if (schema.enum) {
        return schema.enum.map((value) => JSON.stringify(value)).join(" | ");
    }

    if (schema.type === "array") {
        return schema.items ? `${typeExpression(schema.items)}[]` : "unknown[]";
    }

    return PRIMITIVE_TYPES[schema.type ?? ""] ?? "unknown";
};

export const referencedSchemas = (schema: JsonSchema): string[] => {
    const found = schema.$ref ? [refName(schema.$ref)] : [];
    const children = [
        ...(schema.items ? [schema.items] : []),
        ...(schema.allOf ?? []),
        ...Object.values(schema.properties ?? {}),
    ];

    return children.reduce(
        (names, child) => [...names, ...referencedSchemas(child)],
        found,
    );
};

export const orderByDependency = (
    schemas: Record<string, JsonSchema>,
): string[] => {
    const ordered: string[] = [];
    const visiting = new Set<string>();

    const visit = (name: string): void => {
        if (ordered.includes(name)) return;

        if (visiting.has(name)) {
            throw new Error(`circular schema reference through '${name}'`);
        }

        visiting.add(name);

        for (const dependency of referencedSchemas(schemas[name]).sort()) {
            if (schemas[dependency]) visit(dependency);
        }

        visiting.delete(name);
        ordered.push(name);
    };

    for (const name of Object.keys(schemas).sort()) visit(name);

    return ordered;
};
