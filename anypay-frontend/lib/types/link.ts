import type { ComponentProps, ComponentType } from "react";

export type LinkProps = ComponentProps<"a"> & { href: string };

export type LinkComponent = ComponentType<LinkProps>;
