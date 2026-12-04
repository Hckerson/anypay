import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";
import { openApiDocument } from "./openapi-document.ts";
import { routesFile, schemasFile } from "./generate-contract.ts";

const NEST_CONTRACT = "../nest-setup/openapi.json";
const GO_CONTRACT = "../../../go/go-setup/openapi.json";
const SOURCE = process.env.CONTRACT_SOURCE ?? NEST_CONTRACT;
const BACKENDS = [NEST_CONTRACT, GO_CONTRACT];
const OUTPUT_DIR = "lib/contract";
const CHECK = process.argv.includes("--check");
const PARITY = process.argv.includes("--parity");

const formatted = async (path: string, source: string): Promise<string> => {
    const options = await resolveConfig(path);

    return format(source, { ...options, filepath: path });
};

const generate = async (source: string) => {
    const document = openApiDocument.parse(
        JSON.parse(readFileSync(source, "utf8")),
    );
    const schemas = document.components?.schemas ?? {};
    const files: [string, string][] = [];

    for (const [path, content] of [
        [`${OUTPUT_DIR}/schemas.ts`, schemasFile(schemas)],
        [`${OUTPUT_DIR}/routes.ts`, routesFile(document.paths)],
    ]) {
        files.push([path, await formatted(path, content)]);
    }

    return {
        files,
        summary: `${Object.keys(schemas).length} schemas, ${Object.keys(document.paths).length} routes`,
    };
};

const write = async (): Promise<void> => {
    if (!existsSync(SOURCE)) {
        process.stdout.write(
            `${SOURCE} not found - run pnpm openapi in the backend first\n`,
        );
        process.exit(1);
    }

    const { files, summary } = await generate(SOURCE);

    mkdirSync(OUTPUT_DIR, { recursive: true });
    for (const [path, output] of files) writeFileSync(path, output);

    process.stdout.write(`${OUTPUT_DIR}: ${summary} from ${SOURCE}\n`);
};

const check = async (sources: string[]): Promise<void> => {
    let stale = false;

    for (const source of sources) {
        if (!existsSync(source)) {
            process.stdout.write(`${source} not found - check skipped\n`);
            continue;
        }

        const differing = (await generate(source)).files
            .filter(
                ([path, output]) =>
                    (existsSync(path) ? readFileSync(path, "utf8") : "") !==
                    output,
            )
            .map(([path]) => path);

        stale ||= differing.length > 0;
        process.stdout.write(
            differing.length === 0
                ? `${source}: matches ${OUTPUT_DIR}\n`
                : `${source}: differs in ${differing.join(", ")}\n`,
        );
    }

    if (stale) {
        process.stderr.write(
            "run pnpm contract after changing a backend DTO; if only one backend differs, the backends have drifted apart\n",
        );
        process.exit(1);
    }
};

void (CHECK || PARITY ? check(PARITY ? BACKENDS : [SOURCE]) : write());
