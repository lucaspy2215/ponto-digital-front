"use client";

import Form from "next/form";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { ROUTES } from "@/lib/routes";

type Opcao = { value: string; label: string };

type HistoryFiltersProps = {
  meses: Opcao[];
  mes: string;
  tipo: string;
  className?: string;
};

const OPCOES_TIPO: Opcao[] = [
  { value: "", label: "Todos os tipos" },
  { value: "ENTRADA", label: "Entradas" },
  { value: "SAIDA", label: "Saídas" },
];

/** Filtros do histórico na URL (?mes=&tipo=): aplica assim que o usuário escolhe uma opção. */
export function HistoryFilters({ meses, mes, tipo, className = "" }: HistoryFiltersProps) {
  return (
    <Form
      action={ROUTES.history}
      onChange={(evento) => evento.currentTarget.requestSubmit()}
      className={`grid grid-cols-2 gap-4 ${className}`}
    >
      <FilterSelect name="mes" label="Mês" options={meses} defaultValue={mes} />
      <FilterSelect name="tipo" label="Tipo de registro" options={OPCOES_TIPO} defaultValue={tipo} />
    </Form>
  );
}
