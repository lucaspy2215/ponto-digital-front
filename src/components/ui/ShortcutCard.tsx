import Link from "next/link";
import type { ReactNode } from "react";

type ShortcutCardProps = {
  title: string;
  description: string;
  /** Sem href o card é só informativo (tela ainda não existe). */
  href?: string;
  /** Elemento à esquerda do texto (ex.: Avatar). */
  leading?: ReactNode;
  className?: string;
};

export function ShortcutCard({ title, description, href, leading, className = "" }: ShortcutCardProps) {
  const classes = `flex rounded-2xl bg-white p-5 shadow-sm ${leading ? "items-center gap-4" : "flex-col gap-1"} ${className}`;
  const texto = (
    <>
      <h3 className="text-base font-bold text-gray-900 min-[380px]:text-lg">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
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
    <Link href={href} className={`${classes} transition-colors active:bg-gray-50`}>
      {conteudo}
    </Link>
  );
}
