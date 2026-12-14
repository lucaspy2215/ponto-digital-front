import type { ReactNode } from "react";

const VARIANT_STYLES = {
  success: "bg-green/15 text-green-dark",
  warning: "bg-yellow-light text-yellow-800",
  error: "bg-red-light text-red",
  neutral: "bg-gray-100 text-gray-600",
};

type BadgeProps = {
  children: ReactNode;
  variant?: keyof typeof VARIANT_STYLES;
  className?: string;
};

/** Etiqueta curta de situação (ex.: "Comprovante: em processamento"). */
export function Badge({ children, variant = "success", className = "" }: BadgeProps) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${VARIANT_STYLES[variant]} ${className}`}>
      {children}
    </span>
  );
}
