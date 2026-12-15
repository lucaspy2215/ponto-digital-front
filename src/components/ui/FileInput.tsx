"use client";

import { useId, useState, type ComponentProps } from "react";

type FileInputProps = Omit<ComponentProps<"input">, "type"> & {
  label: string;
  /** Texto do botão quando nenhum arquivo foi escolhido. */
  placeholder: string;
};

/** Campo de anexo com rótulo: o input file nativo fica oculto e o botão mostra o nome do arquivo escolhido. */
export function FileInput({ label, placeholder, id, onChange, ...props }: FileInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [nomeArquivo, setNomeArquivo] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold uppercase text-gray-500">{label}</span>

      <label
        htmlFor={inputId}
        className="flex h-14 cursor-pointer items-center rounded-xl border border-gray-300 bg-green-light px-4 text-lg font-semibold text-green-dark transition-colors has-focus-visible:ring-2 has-focus-visible:ring-green-dark"
      >
        <span className="truncate">{nomeArquivo ?? placeholder}</span>
        <input
          id={inputId}
          type="file"
          className="sr-only"
          aria-label={label}
          onChange={(evento) => {
            setNomeArquivo(evento.target.files?.[0]?.name ?? null);
            onChange?.(evento);
          }}
          {...props}
        />
      </label>
    </div>
  );
}
