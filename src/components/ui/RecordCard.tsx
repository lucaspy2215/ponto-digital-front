import type { ComponentProps } from "react";
import { Badge } from "@/components/ui/Badge";

type RecordCardProps = {
  title: string;
  description?: string;
  badge?: string;
  badgeVariant?: ComponentProps<typeof Badge>["variant"];
  /** Com href o card inteiro vira link (ex.: baixar o comprovante). */
  href?: string;
  className?: string;
};

/** Card de um registro em lista: título e detalhe à esquerda, Badge de situação à direita. */
export function RecordCard({ title, description, badge, badgeVariant, href, className = "" }: RecordCardProps) {
  const classes = `flex ${description ? "items-start" : "items-center"} justify-between gap-4 rounded-2xl bg-white px-6 py-5 shadow-sm ${className}`;
  const conteudo = (
    <>
      <div className="min-w-0">
        <p className="text-xl font-bold text-gray-900">{title}</p>
        {description && <p className="mt-2 text-gray-500">{description}</p>}
      </div>
      {badge && (
        <Badge className="shrink-0" variant={badgeVariant}>
          {badge}
        </Badge>
      )}
    </>
  );

  if (!href) return <div className={classes}>{conteudo}</div>;

  // <a> nativo: o destino pode ser um arquivo (PDF), que não passa pela navegação do Next.
  return (
    <a href={href} className={`${classes} transition-colors active:bg-gray-50`}>
      {conteudo}
    </a>
  );
}
