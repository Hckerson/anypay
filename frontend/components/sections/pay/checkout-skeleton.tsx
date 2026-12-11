import { BillSkeleton } from "@/components/sections/pay/bill-skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CHECKOUT_AREA, CHECKOUT_GRID_CLASS } from "@/lib/pay/classes";
import { LOADING_LABEL } from "@/lib/site/constants";

export function CheckoutSkeleton() {
    return (
        <div aria-busy aria-label={LOADING_LABEL} className={CHECKOUT_GRID_CLASS}>
            <div className={CHECKOUT_AREA.bill}>
                <BillSkeleton />
                <Skeleton className="h-control-lg w-full rounded-md" />
            </div>
            <Card className={CHECKOUT_AREA.pay}>
                <CardHeader>
                    <Skeleton className="h-5 w-12" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-4 w-56" />
                </CardContent>
            </Card>
        </div>
    );
}
