import { BILL_ROUTES } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import { CHECKOUT_SAMPLE_ID } from "@/lib/data/checkout";
import { RECEIPT_SAMPLE_ID, RECEIPT_SAMPLES } from "@/lib/data/receipt";
import { readPublic } from "@/lib/public-read";
import { samplesOn } from "@/lib/utils/samples";

const SAMPLE_IDS = {
    pay: new Set([CHECKOUT_SAMPLE_ID, RECEIPT_SAMPLE_ID]),
    receipt: new Set(Object.keys(RECEIPT_SAMPLES)),
} as const;

const ENDPOINTS = { pay: routes.invoicesFindPublic, receipt: routes.receiptsFindOne } as const;

type BillKind = keyof typeof BILL_ROUTES;

const billPage = (pathname: string): { kind: BillKind; id: string } | null => {
    const [first, id, ...rest] = pathname.split("/").filter(Boolean);
    const kind = (Object.keys(BILL_ROUTES) as BillKind[]).find((key) => BILL_ROUTES[key] === `/${first}`);
    return kind && id && rest.length === 0 ? { kind, id } : null;
};

export const billReadFails = async (pathname: string): Promise<boolean> => {
    const page = billPage(pathname);
    if (!page) return false;
    if (samplesOn() && SAMPLE_IDS[page.kind].has(page.id)) return false;
    return (await readPublic(ENDPOINTS[page.kind](page.id))).state === "failed";
};
