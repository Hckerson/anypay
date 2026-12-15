export const CHECKOUT_BAND = "lit-field pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 md:h-56";

export const CHECKOUT_FRAME =
    "relative isolate mx-auto flex w-full max-w-page flex-col gap-(--gaps-xl) px-(--paddings-md) py-(--margins-section-sm) md:px-(--paddings-lg) lg:py-(--margins-section-md)";

export const CHECKOUT_GRID =
    "grid grid-cols-[minmax(0,1fr)] items-start gap-(--gaps-xl) [grid-template-areas:'bill'_'pay'_'progress'_'share'] lg:grid-cols-[minmax(0,1fr)_var(--container-checkout-pay)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-(--margins-section-sm) lg:[grid-template-areas:'bill_pay'_'progress_pay'_'share_pay']";

export const CHECKOUT_AREA = {
    bill: "relative min-w-0 pt-(--paddings-md) [grid-area:bill]",
    pay: "flex min-w-0 flex-col gap-(--gaps-xl) [grid-area:pay]",
    progress: "min-w-0 rounded-card border border-border bg-background-alt p-(--paddings-md) [grid-area:progress]",
    share: "min-w-0 rounded-card border border-border bg-background-alt p-(--paddings-md) [grid-area:share]",
} as const;

export const CHECKOUT_STEPPER = "inset-x-1";

export const CHECKOUT_HANDOFF = "p-0";

export const CHECKOUT_STEPS = 3;

export const CHECKOUT_STEP_OF: Readonly<Record<string, number>> = { OPEN: 1, PARTIAL: 2, PAID: 3 };
