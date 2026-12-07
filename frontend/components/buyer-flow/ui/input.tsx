import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export default function Input({ label, hint, error, id, className = "", ...props }: InputProps) {
  const inputId = id ?? props.name;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className={`field ${className}`}>
      <label htmlFor={inputId}>{label}</label>
      <input id={inputId} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props} />
      {error ? <p className="field__error" id={`${inputId}-error`}>{error}</p> : hint ? <p className="field__hint" id={`${inputId}-hint`}>{hint}</p> : null}
    </div>
  );
}
