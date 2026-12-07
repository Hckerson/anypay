"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { createInvoice, getFxQuote, getInvoice } from "@/lib/buyer-flow/api";
import type { Currency, IntegerString } from "@/lib/buyer-flow/types/contracts";

export function useFxQuote(currency: Currency, amountMinor: IntegerString | null) {
  return useQuery({
    queryKey: ["fx", "indicative", currency, amountMinor],
    queryFn: () => getFxQuote(currency, amountMinor ?? "0"),
    enabled: amountMinor !== null,
  });
}

export function useCreateInvoice() {
  return useMutation({ mutationFn: createInvoice });
}

export function useInvoice(id: string) {
  return useQuery({ queryKey: ["invoice", id], queryFn: () => getInvoice(id) });
}
