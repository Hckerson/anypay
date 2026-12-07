import type { SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: readonly string[];
}

export default function Select({ label, options, id, ...props }: SelectProps) {
  const selectId = id ?? props.name;
  return (
    <div className="field field--compact">
      <label htmlFor={selectId}>{label}</label>
      <select id={selectId} {...props}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  );
}
