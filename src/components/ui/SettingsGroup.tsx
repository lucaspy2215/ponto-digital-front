import type { ReactNode } from "react";

type SettingsGroupProps = {
  title: string;
  /** Linhas do grupo (SettingsRow); ficam separadas por uma linha fina. */
  children: ReactNode;
  className?: string;
};

/** Seção de configurações: título em caixa alta e card branco com as linhas. */
export function SettingsGroup({ title, children, className = "" }: SettingsGroupProps) {
  return (
    <section className={className}>
      <h2 className="text-sm font-semibold uppercase text-gray-500">{title}</h2>
      <ul className="mt-2 divide-y divide-gray-200 rounded-2xl bg-white px-6 shadow-sm">{children}</ul>
    </section>
  );
}
