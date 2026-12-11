export const CHECKOUT_PAGE_CLASS =
    "mx-auto flex w-full max-w-page flex-col gap-(--gaps-xl) px-(--paddings-md) py-(--paddings-lg) lg:px-(--paddings-xl) lg:py-(--paddings-xl)";

export const CHECKOUT_GRID_CLASS =
    "grid items-start gap-(--gaps-xl) [grid-template-areas:'bill'_'picker'_'pay'] lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:grid-rows-[auto_1fr] lg:[grid-template-areas:'picker_bill'_'picker_pay']";

export const CHECKOUT_AREA = {
    bill: "flex min-w-0 flex-col gap-(--gaps-md) [grid-area:bill]",
    picker: "min-w-0 [grid-area:picker]",
    pay: "min-w-0 [grid-area:pay] lg:sticky lg:top-(--paddings-xl)",
} as const;

export const PAY_BAR_CLASS =
    "sticky bottom-0 z-(--z-indices-sticky) -mx-(--paddings-md) flex min-h-pay-bar flex-col justify-center gap-(--gaps-sm) border-t border-border bg-background px-(--paddings-md) py-(--paddings-sm) lg:hidden";

export const DESKTOP_ONLY_CLASS = "max-lg:hidden";

export const FIGURE_ROW_CLASS = "flex items-baseline justify-between gap-(--gaps-md)";

export const FIGURE_LABEL_CLASS = "text-sm text-text-secondary";
