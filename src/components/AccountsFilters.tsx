"use client";

import Form from "next/form";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/lib/routes";

type AccountsFiltersProps = {
  busca: string;
  perfil: string;
  situacao: string;
  className?: string;
};

const OPCOES_PERFIL = [
  { value: "", label: "Todos os perfis" },
  { value: "COLABORADOR", label: "Colaborador" },
  { value: "RH", label: "RH" },
  { value: "ADMIN", label: "Admin TI" },
];

const OPCOES_SITUACAO = [
  { value: "", label: "Todas as contas" },
  { value: "ativas", label: "Ativas" },
  { value: "desativadas", label: "Desativadas" },
];

/**
 * Filtros de Contas e vínculos na URL (?busca=&perfil=&situacao=).
 * Os selects aplicam ao escolher; a busca aplica ao confirmar (Enter/Buscar no teclado).
 */
export function AccountsFilters({ busca, perfil, situacao, className = "" }: AccountsFiltersProps) {
  return (
    <Form
      action={ROUTES.adminAccounts}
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
        maxLength={150}
      />
      <div className="grid grid-cols-2 gap-3">
        <FilterSelect name="perfil" label="Perfil" options={OPCOES_PERFIL} defaultValue={perfil} className="[&_select]:text-base" />
        <FilterSelect
          name="situacao"
          label="Situação da conta"
          options={OPCOES_SITUACAO}
          defaultValue={situacao}
          className="[&_select]:text-base"
        />
      </div>
    </Form>
  );
}
