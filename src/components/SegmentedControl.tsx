type Opcao<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  /** Nome do campo enviado no formulário. */
  name: string;
  /** Texto lido por leitores de tela para o grupo. */
  label: string;
  options: readonly Opcao<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** Seletor de opções lado a lado (ex.: Entrada / Saída). Usa radio nativo por baixo. */
export function SegmentedControl<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
  className = "",
}: SegmentedControlProps<T>) {
  return (
    <fieldset className={`flex gap-1 rounded-2xl border border-gray-200 bg-white p-1.5 ${className}`}>
      <legend className="sr-only">{label}</legend>

      {options.map((opcao) => (
        <label
          key={opcao.value}
          className="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl text-lg font-semibold text-gray-500 transition-colors has-checked:bg-green has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-green-dark"
        >
          <input
            type="radio"
            name={name}
            value={opcao.value}
            checked={value === opcao.value}
            onChange={() => onChange(opcao.value)}
            className="sr-only"
          />
          {opcao.label}
        </label>
      ))}
    </fieldset>
  );
}
