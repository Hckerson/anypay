import { PASSWORD_NUMBER_OR_SYMBOL, PASSWORD_RULES } from "@/lib/auth/constants";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/constants";

export const passwordChecks = (value: string) => [
    { id: "minimum", label: PASSWORD_RULES.minimum, met: value.length >= PASSWORD_MIN_LENGTH },
    { id: "numberOrSymbol", label: PASSWORD_RULES.numberOrSymbol, met: PASSWORD_NUMBER_OR_SYMBOL.test(value) },
    { id: "maximum", label: PASSWORD_RULES.maximum, met: value.length > 0 && value.length <= PASSWORD_MAX_LENGTH },
];
