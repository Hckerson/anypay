import { isValidElement, type ReactNode } from "react";

export type CommandMatchable = {
    textValue?: string;
    children?: ReactNode;
    subtitle?: ReactNode;
    kind?: ReactNode;
    keywords?: readonly string[];
    forceMount?: boolean;
};

export function textOf(node: ReactNode): string {
    if (typeof node === "string" || typeof node === "number") return String(node);
    if (Array.isArray(node)) return node.map(textOf).join(" ");
    if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
    return "";
}

export function matches(query: string, haystack: string) {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return true;
    const text = haystack.toLowerCase();
    return words.every((word) => text.includes(word));
}

export function haystackOf(props: CommandMatchable) {
    return [props.textValue ?? textOf(props.children), textOf(props.subtitle), textOf(props.kind), ...(props.keywords ?? [])].join(" ");
}

export function isShown(props: CommandMatchable, search: string, filtering: boolean) {
    return props.forceMount === true || !filtering || matches(search, haystackOf(props));
}

function isApple() {
    return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
}

export function hotkeyMatches(event: KeyboardEvent, hotkey: string) {
    const parts = hotkey.toLowerCase().split("+").map((part) => part.trim());
    const key = parts[parts.length - 1] ?? "";
    const mod = parts.includes("mod");
    const pressedMod = isApple() ? event.metaKey : event.ctrlKey;
    const code = /^[a-z]$/.test(key) ? `Key${key.toUpperCase()}` : /^[0-9]$/.test(key) ? `Digit${key}` : null;
    const keyMatches = code ? event.code === code : event.key.toLowerCase() === key;
    return (
        keyMatches &&
        mod === pressedMod &&
        parts.includes("shift") === event.shiftKey &&
        parts.includes("alt") === event.altKey
    );
}
