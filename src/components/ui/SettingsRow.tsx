import Link from "next/link";
import type { ReactNode } from "react";

type SettingsRowProps = {
  label: string;
  /** Valor em texto à direita ou um controle (ex.: Switch). */
  children: ReactNode;
  /** Com href a linha inteira vira link e ganha "›" à direita. */
  href?: string;
};

const LINHA = "flex min-h-15 items-center justify-between gap-4 py-3";

/** Linha de um SettingsGroup: rótulo à esquerda e valor ou controle à direita. */
export function SettingsRow({ label, children, href }: SettingsRowProps) {
  const conteudo = (
    <>
      <span className="text-lg font-semibold text-gray-900">{label}</span>
      <span className="text-right text-gray-500">
        {children}
        {href && (
          <span aria-hidden="true" className="ml-2 font-bold text-gray-400">
            ›
          </span>
        )}
      </span>
    </>
  );

  if (!href) return <li className={LINHA}>{conteudo}</li>;

  return (
    <li>
      <Link href={href} className={`${LINHA} transition-colors active:bg-gray-50`}>
        {conteudo}
      </Link>
    </li>
  );
}
