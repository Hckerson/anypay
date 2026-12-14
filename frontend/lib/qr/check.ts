import { QR_MESSAGES, type QrMessages } from "@/lib/pay/share-copy";
import { MAX_VERSION, byteCapacity } from "@/lib/qr/tables";
import type { QrIssue } from "@/lib/types";

const LOCAL =
    /^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$|\.(local|localhost|internal|lan|home\.arpa)$/i;
const STAGING = /(^|[.-])(staging|stage|stg|dev|preview|uat|qa|test|sandbox)([.-]|\d|$)|-git-|deploy-preview-/i;
const TRACKING = /^(utm_\w+|fbclid|gclid|dclid|msclkid|mc_eid|igshid|ttclid|yclid)$/i;
export const HIDDEN = /[\s\u00a0\u200b-\u200f\u2028\u2029\u2060\ufeff]/g;
export const HIDDEN_SPLIT = /([\s\u00a0\u200b-\u200f\u2028\u2029\u2060\ufeff])/;
export const URL_PARTS = /^([a-z][\w+.-]*:\/\/)([^/?#]*)([\s\S]*)$/i;

export const fillTemplate = (template: string, values: Record<string, string>) =>
    template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

const versionFor = (text: string) => {
    const bytes = new TextEncoder().encode(text).length;
    for (let v = 1; v <= MAX_VERSION; v++) if (bytes <= byteCapacity(v)) return v;
    return null;
};

export const withoutTracking = (url: string) => {
    try {
        const parsed = new URL(url);
        for (const key of [...parsed.searchParams.keys()]) if (TRACKING.test(key)) parsed.searchParams.delete(key);
        return parsed.toString();
    } catch {
        return url;
    }
};

const sideOf = (version: number) => `${version * 4 + 17}×${version * 4 + 17}`;

type CheckOptions = { publicOrigin?: string; denseVersion?: number; messages?: Partial<QrMessages> };

export const checkQrUrl = (url: string, { publicOrigin, denseVersion = 7, messages }: CheckOptions = {}): QrIssue[] => {
    const t = { ...QR_MESSAGES, ...messages };
    const issues: QrIssue[] = [];
    const clean = url.replace(HIDDEN, "");
    if (clean !== url) issues.push({ id: "hidden", tone: "danger", message: t.hidden, fix: { label: t.hiddenFix, value: clean } });
    let parsed: URL | null = null;
    try {
        parsed = new URL(clean);
    } catch {
        parsed = null;
    }
    const swap = () =>
        parsed && publicOrigin
            ? {
                  label: fillTemplate(t.publicFix, { host: new URL(publicOrigin).host }),
                  value: new URL(parsed.pathname + parsed.search + parsed.hash, publicOrigin).toString(),
              }
            : undefined;
    if (parsed && LOCAL.test(parsed.hostname)) {
        issues.push({ id: "local", tone: "danger", message: fillTemplate(t.local, { host: parsed.host }), fix: swap() });
    } else if (parsed && STAGING.test(parsed.hostname.split(".").slice(0, -1).join("."))) {
        issues.push({ id: "staging", tone: "warning", message: fillTemplate(t.staging, { host: parsed.hostname }), fix: swap() });
    }
    if (parsed?.protocol === "http:" && !LOCAL.test(parsed.hostname)) {
        issues.push({ id: "http", tone: "warning", message: t.http, fix: { label: t.httpFix, value: clean.replace(/^http:/i, "https:") } });
    }
    const version = versionFor(clean);
    if (version === null) {
        issues.push({ id: "too-long", tone: "danger", message: t.tooLong });
    } else if (version >= denseVersion) {
        const stripped = withoutTracking(clean);
        const after = versionFor(stripped);
        issues.push({
            id: "dense",
            tone: "warning",
            message: fillTemplate(t.dense, { modules: sideOf(version) }),
            fix: after && after < version ? { label: fillTemplate(t.denseFix, { modules: sideOf(after) }), value: stripped } : undefined,
        });
    }
    return issues;
};
