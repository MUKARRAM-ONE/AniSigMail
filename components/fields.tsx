"use client";

import { useId, type ReactNode } from "react";

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: "text" | "email" | "tel" | "url";
  autoComplete?: string;
  placeholder?: string;
};

export function TextField({ label, value, onChange, error, type = "text", autoComplete, placeholder }: TextFieldProps) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={type === "url" ? "text" : type}
        inputMode={type === "url" ? "url" : undefined}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="control w-full px-3 py-2"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="border-t border-line px-6 py-7 first:border-t-0">
      <h2 className="text-lg font-bold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-soft">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

type ChoiceProps<T extends string> = {
  legend: string;
  hideLegend?: boolean;
  options: readonly { id: T; label: string; art?: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  columns: string;
};

/** Radio buttons drawn as tiles, so arrow keys and screen readers work as usual. */
export function Choice<T extends string>({ legend, hideLegend, options, value, onChange, columns }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className="relative min-w-0">
      <legend className={hideLegend ? "sr-only" : "mb-1 text-sm font-medium"}>{legend}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {options.map(({ id, label, art }) => (
          <label key={id} className="tile flex cursor-pointer flex-col items-center justify-center gap-2 p-2 text-center text-sm">
            <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} className="sr-only" />
            {art}
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input id={id} type="color" value={value} onChange={(event) => onChange(event.target.value)} className="control h-11 w-full cursor-pointer p-1" />
    </div>
  );
}
