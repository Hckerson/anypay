import type { AppShell1Props } from "@/components/layout/app-shell-01/app-shell1";
import {
    toNavSections,
    toUserLinks,
    toWorkspaces,
} from "@/components/layout/shell-icons";
import { APP_SHELL_1_EXAMPLE } from "@/lib/data/shell/app-shell-01-example";

export const appShell1ExampleProps: AppShell1Props = {
    ...APP_SHELL_1_EXAMPLE,
    sections: toNavSections(APP_SHELL_1_EXAMPLE.sections),
    userLinks: toUserLinks(APP_SHELL_1_EXAMPLE.userLinks),
    workspaces: toWorkspaces(APP_SHELL_1_EXAMPLE.workspaces),
};
