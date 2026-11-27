import type { ReactNode } from "react";

interface FieldProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}

/** Label + control + hint/error, wired for screen readers via ids. */
export function Field({ id, label, hint, error, optional, children, className = "" }: FieldProps) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink-800">
          {label}
        </label>
        {optional && <span className="text-xs text-ink-400">Optional</span>}
      </div>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-rose-700">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-ink-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function describedBy(id: string, error?: string, hint?: unknown): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export const inputClass = (invalid: boolean) =>
  `block w-full rounded-lg bg-white px-3.5 py-2.5 text-[15px] text-ink-900 shadow-sm ring-1 ring-inset placeholder:text-ink-300 transition focus:outline-none focus:ring-2 disabled:bg-ink-50 disabled:text-ink-500 ${
    invalid ? "ring-rose-400 focus:ring-rose-500" : "ring-ink-200 hover:ring-ink-300 focus:ring-teal-600"
  }`;
