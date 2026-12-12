import Link from "next/link";

type ShortcutCardProps = {
  title: string;
  description: string;
  /** Sem href o card é só informativo (tela ainda não existe). */
  href?: string;
  className?: string;
};

export function ShortcutCard({ title, description, href, className = "" }: ShortcutCardProps) {
  const classes = `flex flex-col gap-1 rounded-2xl bg-white p-5 shadow-sm ${className}`;
  const conteudo = (
    <>
      <h3 className="text-base font-bold text-gray-900 min-[380px]:text-lg">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
    </>
  );

  if (!href) return <div className={classes}>{conteudo}</div>;

  return (
    <Link href={href} className={`${classes} transition-colors active:bg-gray-50`}>
      {conteudo}
    </Link>
  );
}
