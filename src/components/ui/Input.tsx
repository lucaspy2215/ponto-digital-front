"use client";

import { useId, type ComponentProps } from "react";

type InputProps = ComponentProps<"input"> & {
  label: string;
  /** Esconde o rótulo na tela (continua acessível a leitores de tela). */
  hideLabel?: boolean;
  error?: string;
};

export function Input({ label, hideLabel = false, error, id, className = "", ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasError = Boolean(error);
  const borderColor = hasError ? "border-red" : "border-gray-300 focus:border-green";

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className={hideLabel ? "sr-only" : "text-sm font-semibold uppercase text-gray-500"}>
        {label}
      </label>

      <input
        id={inputId}
        aria-invalid={hasError}
        className={`h-14 rounded-xl border bg-white px-4 text-lg text-gray-900 outline-none ${borderColor} ${className}`}
        {...props}
      />

      {hasError && <span className="text-sm text-red">{error}</span>}
    </div>
  );
}
