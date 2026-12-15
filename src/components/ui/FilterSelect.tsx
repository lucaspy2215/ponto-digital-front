import type { ComponentProps } from "react";

type Opcao = { value: string; label: string };

type FilterSelectProps = Omit<ComponentProps<"select">, "children"> & {
  /** Texto lido por leitores de tela (o visual mostra só a opção escolhida). */
  label: string;
  options: Opcao[];
};

/** Filtro em formato de pílula, usando o select nativo do celular. */
export function FilterSelect({ label, options, className = "", ...props }: FilterSelectProps) {
  return (
    <label className={`block ${className}`}>
      <span className="sr-only">{label}</span>
      <select
        className="h-12 w-full cursor-pointer appearance-none rounded-full border border-gray-200 bg-white px-4 text-center text-lg font-semibold text-gray-900 focus-visible:outline-2 focus-visible:outline-green-dark"
        {...props}
      >
        {options.map((opcao) => (
          <option key={opcao.value} value={opcao.value}>
            {opcao.label}
          </option>
        ))}
      </select>
    </label>
  );
}
