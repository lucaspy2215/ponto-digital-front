import type { ComponentProps } from "react";

const SIZE_STYLES = {
  md: "h-14 rounded-xl text-lg font-semibold",
  lg: "h-18 rounded-2xl text-xl font-bold",
};

const VARIANT_STYLES = {
  primary: "bg-green text-white hover:bg-green-dark",
  secondary: "border border-gray-200 bg-white text-green-dark hover:bg-gray-50",
  /** Ação destrutiva ou de saída (ex.: Sair da conta). */
  danger: "border border-gray-200 bg-white text-red hover:bg-red-light",
};

type ButtonStyle = {
  size?: keyof typeof SIZE_STYLES;
  variant?: keyof typeof VARIANT_STYLES;
};

type ButtonProps = ComponentProps<"button"> & ButtonStyle;

/** Classes do botão, para reaproveitar o mesmo visual em links (ex.: <Link className={buttonStyles()}>). */
export function buttonStyles({ size = "md", variant = "primary" }: ButtonStyle = {}) {
  return `flex w-full items-center justify-center transition-colors disabled:opacity-60 ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]}`;
}

export function Button({ type = "button", size = "md", variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`${buttonStyles({ size, variant })} ${className}`}
      {...props}
    />
  );
}
