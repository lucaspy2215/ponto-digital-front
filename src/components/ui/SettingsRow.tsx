import type { ReactNode } from "react";

type SettingsRowProps = {
  label: string;
  /** Valor em texto à direita ou um controle (ex.: Switch). */
  children: ReactNode;
};

/** Linha de um SettingsGroup: rótulo à esquerda e valor ou controle à direita. */
export function SettingsRow({ label, children }: SettingsRowProps) {
  return (
    <li className="flex min-h-15 items-center justify-between gap-4 py-3">
      <span className="text-lg font-semibold text-gray-900">{label}</span>
      <span className="text-right text-gray-500">{children}</span>
    </li>
  );
}
