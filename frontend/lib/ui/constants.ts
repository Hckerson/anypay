export const COMMAND_LIST_LABEL = "Commands";

export const COMMAND_DIALOG_LABEL = "Command menu";

export const COMMAND_PLACEHOLDER = "Search…";

export const COMMAND_SEARCH_LABEL = "Search";

export const COMMAND_EMPTY = "No results";

export const COMMAND_SEARCHING = "Searching…";

export const COMMAND_HOTKEY = "mod+k";

export const meterValueText = (value: string, max: string, unit: string | undefined, percent: number) =>
    `${value} of ${max}${unit ? ` ${unit}` : ""}, ${percent} percent`;
