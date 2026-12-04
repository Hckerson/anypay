export function panelFocusTarget(root: HTMLElement | null) {
    return (
        root?.querySelector<HTMLElement>("textarea") ??
        root?.querySelector<HTMLElement>("input, button:not([disabled])") ??
        null
    );
}
