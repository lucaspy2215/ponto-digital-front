import type { ComponentProps } from "react";

const SIZE_STYLES = {
  md: "h-14 rounded-xl text-lg font-semibold",
  lg: "h-18 rounded-2xl text-xl font-bold",
};

const VARIANT_STYLES = {
  primary: "bg-green text-white hover:bg-green-dark",
  secondary: "border border-gray-200 bg-white text-green-dark hover:bg-gray-50",
};

type ButtonProps = ComponentProps<"button"> & {
  size?: keyof typeof SIZE_STYLES;
  variant?: keyof typeof VARIANT_STYLES;
};

export function Button({ type = "button", size = "md", variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`w-full transition-colors disabled:opacity-60 ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${className}`}
      {...props}
    />
  );
}
