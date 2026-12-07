import type { Metadata } from "next";
import CheckoutFlow from "@/components/buyer-flow/pay/checkout-flow";

export const metadata: Metadata = { title: "Pay invoice" };

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CheckoutFlow id={id} />;
}
