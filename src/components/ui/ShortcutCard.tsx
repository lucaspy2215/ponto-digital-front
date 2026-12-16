import Link from "next/link";
import type { ReactNode } from "react";

type ShortcutCardProps = {
  title: string;
  description: string;
  /** Sem href o card é só informativo (tela ainda não existe). */
  href?: string;
  /** Elemento à esquerda do texto (ex.: Avatar). */
  leading?: ReactNode;
  /** "dark": fundo verde escuro e texto branco (ex.: recursos do Admin). */
  variant?: keyof typeof VARIANT_STYLES;
  className?: string;
};

const VARIANT_STYLES = {
  light: { card: "bg-white", toque: "active:bg-gray-50", titulo: "text-gray-900", descricao: "text-gray-500" },
  dark: { card: "bg-green-dark", toque: "active:bg-green", titulo: "text-white", descricao: "text-white/90" },
};

export function ShortcutCard({ title, description, href, leading, variant = "light", className = "" }: ShortcutCardProps) {
  const estilo = VARIANT_STYLES[variant];
  const classes = `flex rounded-2xl p-5 shadow-sm ${estilo.card} ${leading ? "items-center gap-4" : "flex-col gap-1"} ${className}`;
  const texto = (
    <>
      <h3 className={`text-base font-bold min-[380px]:text-lg ${estilo.titulo}`}>{title}</h3>
      <p className={`text-sm ${estilo.descricao}`}>{description}</p>
    </>
  );
  const conteudo = leading ? (
    <>
      {leading}
      <div className="flex min-w-0 flex-col gap-1">{texto}</div>
    </>
  ) : (
    texto
  );

  if (!href) return <div className={classes}>{conteudo}</div>;

  return (
    <Link href={href} className={`${classes} transition-colors ${estilo.toque}`}>
      {conteudo}
    </Link>
  );
}
