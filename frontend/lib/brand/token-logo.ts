import { TOKEN_LOGO_PATTERNS } from "@/lib/brand/logo-hosts";

const WILDCARD_TAIL = /\*\*$/;

const parse = (src: string) => {
    try {
        return new URL(src);
    } catch {
        return null;
    }
};

export const optimizableLogo = (src: string) => {
    const url = parse(src);
    if (!url) return false;
    return TOKEN_LOGO_PATTERNS.some(
        ({ protocol, hostname, pathname }) =>
            url.protocol === `${protocol}:` &&
            url.hostname === hostname &&
            url.port === "" &&
            url.pathname.startsWith(pathname.replace(WILDCARD_TAIL, "")),
    );
};
