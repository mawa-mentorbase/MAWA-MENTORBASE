import type { ReactNode } from "react";

/** 16px text on inputs stops iOS Safari zooming in on focus. */
export const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-navy placeholder:text-slate-400 focus:border-navy aria-[invalid=true]:border-red-600";

export function fieldProps(name: string, error?: string) {
  return { id: name, name, "aria-invalid": !!error, "aria-describedby": error ? `${name}-error` : undefined };
}

export function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-semibold">{label} <span aria-hidden className="text-red-700">*</span></label>
      {children}
      {error && <p id={`${name}-error`} className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
