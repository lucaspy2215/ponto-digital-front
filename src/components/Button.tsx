import type { ComponentProps } from "react";

const SIZE_STYLES = {
  md: "h-14 rounded-xl text-lg font-semibold",
  lg: "h-18 rounded-2xl text-xl font-bold",
};

type ButtonProps = ComponentProps<"button"> & {
  size?: keyof typeof SIZE_STYLES;
};

export function Button({ type = "button", size = "md", className = "", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`w-full bg-green text-white transition-colors hover:bg-green-dark disabled:opacity-60 ${SIZE_STYLES[size]} ${className}`}
      {...props}
    />
  );
}
