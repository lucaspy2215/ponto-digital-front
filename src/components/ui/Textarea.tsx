"use client";

import { useId, type ComponentProps } from "react";

type TextareaProps = ComponentProps<"textarea"> & {
  label: string;
  error?: string;
};

/** Campo de texto longo com rótulo, no mesmo visual do Input. */
export function Textarea({ label, error, id, rows = 3, className = "", ...props }: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const hasError = Boolean(error);
  const borderColor = hasError ? "border-red" : "border-gray-300 focus:border-green";

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={textareaId} className="text-sm font-semibold uppercase text-gray-500">
        {label}
      </label>

      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={hasError}
        className={`resize-none rounded-xl border bg-white px-4 py-3 text-lg text-gray-900 outline-none ${borderColor} ${className}`}
        {...props}
      />

      {hasError && <span className="text-sm text-red">{error}</span>}
    </div>
  );
}
