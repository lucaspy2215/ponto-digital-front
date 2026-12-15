"use client";

import type { ComponentProps } from "react";

type SwitchProps = Omit<ComponentProps<"input">, "type" | "onChange"> & {
  /** Texto lido por leitores de tela (o rótulo visível fica na linha). */
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** Botão liga/desliga. Usa checkbox nativo com role="switch" (acessível pelo teclado). */
export function Switch({ label, checked, onChange, className = "", ...props }: SwitchProps) {
  return (
    <label
      className={`relative inline-flex h-9 w-16 shrink-0 cursor-pointer items-center rounded-full bg-gray-300 transition-colors has-checked:bg-green has-focus-visible:ring-2 has-focus-visible:ring-green-dark ${className}`}
    >
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        onChange={(evento) => onChange(evento.target.checked)}
        className="peer sr-only"
        {...props}
      />
      <span className="absolute left-1 size-7 rounded-full bg-white shadow transition-transform peer-checked:translate-x-7" />
    </label>
  );
}
