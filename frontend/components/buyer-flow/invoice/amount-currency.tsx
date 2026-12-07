import { useRef } from "react";
import Select from "@/components/buyer-flow/ui/select";
import { CURRENCIES } from "@/lib/buyer-flow/constants";
import { formatAmountInput } from "@/lib/buyer-flow/money";
import type { Currency } from "@/lib/buyer-flow/types/contracts";

export default function AmountCurrency({ amount, currency, error, onAmount, onCurrency }: {
  amount: string;
  currency: Currency;
  error?: string;
  onAmount: (value: string) => void;
  onCurrency: (value: Currency) => void;
}) {
  const amountInput = useRef<HTMLInputElement>(null);

  function updateAmount(event: React.ChangeEvent<HTMLInputElement>) {
    const rawValue = event.currentTarget.value;
    const rawPosition = event.currentTarget.selectionStart ?? rawValue.length;
    const ungroupedPosition = rawValue.slice(0, rawPosition).replaceAll(",", "").length;
    const formattedValue = formatAmountInput(rawValue);
    onAmount(formattedValue);

    if (formattedValue !== rawValue) {
      requestAnimationFrame(() => {
        const input = amountInput.current;
        if (!input) return;
        let position = 0;
        let ungroupedCharacters = 0;
        while (position < formattedValue.length && ungroupedCharacters < ungroupedPosition) {
          if (formattedValue[position] !== ",") ungroupedCharacters += 1;
          position += 1;
        }
        input.setSelectionRange(position, position);
      });
    }
  }

  return (
    <div className="amount-combo">
      <div className="field amount-combo__input">
        <label htmlFor="amount">Amount</label>
        <input ref={amountInput} id="amount" name="amount" value={amount} onChange={updateAmount} inputMode="decimal" placeholder="0.00" aria-invalid={Boolean(error)} aria-describedby={error ? "amount-error" : undefined} />
        {error && <p className="field__error" id="amount-error">{error}</p>}
      </div>
      <Select label="Currency" name="currency" value={currency} options={CURRENCIES} onChange={(event) => onCurrency(event.target.value as Currency)} />
    </div>
  );
}
