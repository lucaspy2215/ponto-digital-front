import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button">;

export function Button({ type = "button", className = "", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`h-14 w-full rounded-xl bg-green text-lg font-semibold text-white transition-colors hover:bg-green-dark disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}
