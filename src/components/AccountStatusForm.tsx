"use client";

import { startTransition, useActionState, useState } from "react";
import { alterarSituacaoVinculo, type ResultadoAlteracaoVinculo } from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { StatusMessage } from "@/components/ui/StatusMessage";

type AccountStatusFormProps = {
  id: number;
  ativo: boolean;
  className?: string;
};

/** Desativa (com confirmação) ou reativa uma conta. A conta nunca é apagada. */
export function AccountStatusForm({ id, ativo, className = "" }: AccountStatusFormProps) {
  const [resultado, action, estaEnviando] = useActionState<ResultadoAlteracaoVinculo, FormData>(alterarSituacaoVinculo, {});
  const [confirmando, setConfirmando] = useState(false);

  return (
    <form
      className={`flex flex-col gap-4 ${className}`}
      onSubmit={(evento) => {
        evento.preventDefault();
        const dados = new FormData();
        dados.set("id", String(id));
        dados.set("ativo", String(!ativo));
        startTransition(() => action(dados));
      }}
    >
      {ativo && confirmando && (
        <StatusMessage
          variant="warning"
          title="Desativar este vínculo?"
          description="A pessoa sai do sistema na hora e não consegue mais entrar nem registrar ponto. O histórico é mantido e a conta pode ser reativada."
        />
      )}

      {!ativo ? (
        <Button type="submit" size="lg" disabled={estaEnviando}>
          {estaEnviando ? "Reativando..." : "Reativar vínculo"}
        </Button>
      ) : confirmando ? (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => setConfirmando(false)} disabled={estaEnviando}>
            Cancelar
          </Button>
          <Button type="submit" variant="danger" disabled={estaEnviando}>
            {estaEnviando ? "Desativando..." : "Confirmar"}
          </Button>
        </div>
      ) : (
        <Button variant="danger" size="lg" onClick={() => setConfirmando(true)}>
          Desativar vínculo
        </Button>
      )}

      {resultado.mensagemErro && (
        <StatusMessage variant="error" title="Situação não alterada" description={resultado.mensagemErro} />
      )}
    </form>
  );
}
