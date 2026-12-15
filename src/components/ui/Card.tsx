import type { ComponentProps, ReactNode } from "react";

const BADGE_STYLES = {
  success: "bg-green/15 text-green-dark",
  warning: "bg-yellow-light text-yellow-800",
};

type CardProps = Omit<ComponentProps<"div">, "title"> & {
  label: string;
  title: ReactNode;
  badge?: string;
  badgeVariant?: keyof typeof BADGE_STYLES;
};

export function Card({ label, title, badge, badgeVariant = "success", className = "", ...props }: CardProps) {
  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-2xl bg-white px-6 py-5 shadow-sm ${className}`}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-sm font-semibold uppercase text-gray-500">{label}</span>
        <p className="text-lg font-bold text-gray-900">{title}</p>
      </div>

      {badge && (
        <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${BADGE_STYLES[badgeVariant]}`}>
          {badge}
        </span>
      )}
    </div>
  );
}
