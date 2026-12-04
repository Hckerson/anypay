interface DataTableSpacerRowProps {
    colSpan: number;
    height: number;
}

function DataTableSpacerRow({ colSpan, height }: DataTableSpacerRowProps) {
    return (
        <tr aria-hidden>
            <td colSpan={colSpan} style={{ height }} className="p-0" />
        </tr>
    );
}

export { DataTableSpacerRow };
export type { DataTableSpacerRowProps };
