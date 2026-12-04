export type BlockStatus = "loading" | "error";

export type BlockState = BlockStatus | "empty";

export type BlockData =
    readonly unknown[] | string | number | object | null | undefined;

export interface BlockStateProps {
    errorMessage?: string;
    status?: BlockStatus;
}

export type LoadStatus =
    "idle" | "loading" | "refreshing" | "success" | "error";
