import type { ComponentProps, ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";

type StatusCardProps = {
  badge: string;
  badgeVariant?: ComponentProps<typeof Badge>["variant"];
  children: ReactNode;
  className?: string;
};

/** Card branco com um Badge de situação e o texto explicativo abaixo. */
export function StatusCard({ badge, badgeVariant, children, className = "" }: StatusCardProps) {
  return (
    <div role="status" className={`rounded-2xl bg-white px-6 py-4 shadow-sm ${className}`}>
      <Badge variant={badgeVariant}>{badge}</Badge>
      <p className="mt-2 text-gray-800">{children}</p>
    </div>
  );
}
