import { Fragment, type CSSProperties, type ReactNode } from "react";
import { FORCED_STATES, STATE_LABEL } from "@/lib/design/copy";
import { DESIGN_COL_HEAD, DESIGN_GRID, DESIGN_ROW_HEAD } from "@/lib/ui/design-page";

type StateGridProps<R extends string, S extends string> = {
    rows: readonly R[];
    states: readonly S[];
    cell: (row: R, state: S, demo: { "data-demo-state"?: S }) => ReactNode;
};

export function StateGrid<R extends string, S extends keyof typeof STATE_LABEL>({ rows, states, cell }: StateGridProps<R, S>) {
    const style = { "--cols": states.length } as CSSProperties;
    return (
        <div className={DESIGN_GRID} style={style}>
            <span />
            {states.map((state) => (
                <span key={state} className={DESIGN_COL_HEAD}>
                    {STATE_LABEL[state]}
                </span>
            ))}
            {rows.map((row) => (
                <Fragment key={row}>
                    <span className={DESIGN_ROW_HEAD}>{row}</span>
                    {states.map((state) => (
                        <div key={state} className="flex min-w-0">
                            {cell(row, state, FORCED_STATES.has(state) ? { "data-demo-state": state } : {})}
                        </div>
                    ))}
                </Fragment>
            ))}
        </div>
    );
}
