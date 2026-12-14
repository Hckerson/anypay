export const CHECKOUT_FRAME =
    "mx-auto flex w-full max-w-page flex-col gap-(--gaps-xl) px-(--paddings-md) py-(--margins-section-sm) md:px-(--paddings-lg) lg:py-(--margins-section-md)";

export const CHECKOUT_GRID =
    "grid grid-cols-[minmax(0,1fr)] items-start gap-(--gaps-xl) [grid-template-areas:'bill'_'pay'_'progress'_'share'] lg:grid-cols-[minmax(0,1fr)_var(--container-checkout-pay)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-(--margins-section-sm) lg:[grid-template-areas:'bill_pay'_'progress_pay'_'share_pay']";

export const CHECKOUT_AREA = {
    bill: "min-w-0 [grid-area:bill]",
    pay: "flex min-w-0 flex-col gap-(--gaps-xl) [grid-area:pay]",
    progress: "min-w-0 [grid-area:progress]",
    share: "min-w-0 [grid-area:share]",
} as const;
