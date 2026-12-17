"use client";

import Form from "next/form";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/lib/routes";

type Opcao = { value: string; label: string };

type RecordsFiltersProps = {
  periodos: Opcao[];
  mes: string;
  situacao: string;
  busca: string;
  className?: string;
};

const OPCOES_SITUACAO: Opcao[] = [
  { value: "", label: "Situação: todas" },
  { value: "EM_DIA", label: "Situação: em dia" },
  { value: "ATENCAO", label: "Situação: atenção" },
  { value: "REVISAR", label: "Situação: revisar" },
  { value: "SEM_DADOS", label: "Situação: sem dados" },
];

/**
 * Filtros da consulta de registros do RH na URL (?busca=&mes=&situacao=).
 * Os selects aplicam ao escolher; a busca aplica ao confirmar (Enter/Buscar no teclado).
 */
export function RecordsFilters({ periodos, mes, situacao, busca, className = "" }: RecordsFiltersProps) {
  return (
    <Form
      action={ROUTES.rhRecords}
      onChange={(evento) => {
        if (evento.target instanceof HTMLSelectElement) evento.currentTarget.requestSubmit();
      }}
      className={`flex flex-col gap-4 ${className}`}
    >
      <Input
        label="Buscar por nome ou matrícula"
        hideLabel
        type="search"
        name="busca"
        enterKeyHint="search"
        placeholder="Buscar por nome ou matrícula"
        defaultValue={busca}
        maxLength={100}
      />
      <div className="grid grid-cols-2 gap-3">
        <FilterSelect name="mes" label="Período" options={periodos} defaultValue={mes} className="[&_select]:text-base" />
        <FilterSelect
          name="situacao"
          label="Situação"
          options={OPCOES_SITUACAO}
          defaultValue={situacao}
          className="[&_select]:text-base"
        />
      </div>
    </Form>
  );
}
