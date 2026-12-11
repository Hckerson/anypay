import { extendTailwindMerge, type ClassNameValue } from "tailwind-merge";

const merge = extendTailwindMerge({
    extend: {
        theme: {
            spacing: [
                "sidebar",
                "sidebar-mobile",
                "sidebar-rail",
                "header",
                "settings-nav",
                "nav-item",
                "touch-min",
                "control-sm",
                "control-md",
                "control-lg",
                "avatar",
                "icon-sm",
                "icon-md",
                "icon-lg",
                "row",
                "pay-bar",
                "form-label",
            ],
        },
        classGroups: {
            "font-size": [
                {
                    text: [
                        "h1",
                        "h2",
                        "h3",
                        "h4",
                        "h5",
                        "h6",
                        "label",
                        "caption",
                        "micro",
                    ],
                },
            ],
        },
    },
});

type StateClass<State> = (state: State) => string | undefined;

type ClassValue<State> = ClassNameValue | StateClass<State>;

export function cn(...classes: ClassNameValue[]): string;
export function cn<State>(
    ...classes: ClassValue<State>[]
): string | ((state: State) => string);
export function cn<State>(...classes: ClassValue<State>[]) {
    const resolve = (state?: State) =>
        merge(
            classes.map((value) =>
                typeof value === "function" ? value(state as State) : value,
            ),
        );
    return classes.some((value) => typeof value === "function")
        ? (state: State) => resolve(state)
        : resolve();
}
