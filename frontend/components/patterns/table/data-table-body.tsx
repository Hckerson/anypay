import type { ComponentProps } from "react";

function DataTableBody(props: ComponentProps<"tbody">) {
    return <tbody role="rowgroup" {...props} />;
}

export { DataTableBody };
