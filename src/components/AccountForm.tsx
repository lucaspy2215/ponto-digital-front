"use client";

import { startTransition, useActionState, useId, useState } from "react";
import { cadastrarVinculo, type ResultadoCadastroVinculo } from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StatusMessage } from "@/components/ui/StatusMessage";
import type { Perfil } from "@/lib/api";

const OPCOES_PERFIL = [
  { value: "COLABORADOR", label: "Colaborador" },
  { value: "RH", label: "RH" },
  { value: "ADMIN", label: "Admin TI" },
] as const;

type Unidade = { id: number; nome: string };

/** Formulário de cadastro de conta e vínculo (POST /admin/usuarios). */
export function AccountForm({ unidades, className = "" }: { unidades: Unidade[]; className?: string }) {
  const [perfil, setPerfil] = useState<Perfil>("COLABORADOR");
  const [resultado, action, estaEnviando] = useActionState<ResultadoCadastroVinculo, FormData>(cadastrarVinculo, {});
  const unidadeId = useId();
  const erroDe = (campo: ResultadoCadastroVinculo["campo"]) =>
    resultado.campo === campo ? resultado.mensagemErro : undefined;
  const erroUnidade = erroDe("unidade_id");

  return (
    <form
      className={`flex flex-col gap-5 ${className}`}
      // Envio manual (sem action={...}) para o React não limpar os campos quando a API recusar.
      onSubmit={(evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        startTransition(() => action(dados));
      }}
    >
      <Input label="Nome completo" name="nome" required maxLength={150} autoComplete="off" error={erroDe("nome")} />

      <Input
        label="Matrícula"
        name="matricula"
        required
        maxLength={20}
        pattern="[A-Za-z0-9]+"
        title="Só letras e números"
        autoComplete="off"
        error={erroDe("matricula")}
      />

      <Input
        label="Senha inicial"
        name="senha"
        type="password"
        required
        minLength={8}
        maxLength={72}
        autoComplete="new-password"
        error={erroDe("senha")}
      />
      <p className="-mt-3 text-sm text-gray-500">Mínimo de 8 caracteres, com letras e números.</p>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase text-gray-500">Perfil</span>
        <SegmentedControl name="perfil" label="Perfil" options={OPCOES_PERFIL} value={perfil} onChange={setPerfil} />
        {erroDe("perfil") && <span className="text-sm text-red">{erroDe("perfil")}</span>}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={unidadeId} className="text-sm font-semibold uppercase text-gray-500">
          Unidade
        </label>
        <select
          id={unidadeId}
          name="unidade_id"
          required
          defaultValue={unidades.length === 1 ? String(unidades[0].id) : ""}
          aria-invalid={Boolean(erroUnidade)}
          className={`h-14 rounded-xl border bg-white px-4 text-lg text-gray-900 outline-none ${erroUnidade ? "border-red" : "border-gray-300 focus:border-green"}`}
        >
          <option value="" disabled>
            Escolha a unidade
          </option>
          {unidades.map((unidade) => (
            <option key={unidade.id} value={unidade.id}>
              {unidade.nome}
            </option>
          ))}
        </select>
        {erroUnidade && <span className="text-sm text-red">{erroUnidade}</span>}
      </div>

      <Input label="Cargo (opcional)" name="cargo" maxLength={100} autoComplete="off" error={erroDe("cargo")} />

      <Button type="submit" size="lg" className="mt-2" disabled={estaEnviando}>
        {estaEnviando ? "Cadastrando..." : "Cadastrar vínculo"}
      </Button>

      {resultado.mensagemErro && !resultado.campo && (
        <StatusMessage variant="error" title="Vínculo não cadastrado" description={resultado.mensagemErro} />
      )}
    </form>
  );
}
