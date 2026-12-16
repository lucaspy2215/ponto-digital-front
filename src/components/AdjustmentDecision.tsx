"use client";

import { startTransition, useActionState, useState } from "react";
import { analisarAjuste, type ResultadoAnalise } from "@/app/actions/rh";
import { Button } from "@/components/ui/Button";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { Textarea } from "@/components/ui/Textarea";

type AdjustmentDecisionProps = {
  id: number;
  className?: string;
};

/** Botões Aprovar / Rejeitar de uma solicitação pendente. Rejeitar pede o motivo antes de enviar. */
export function AdjustmentDecision({ id, className = "" }: AdjustmentDecisionProps) {
  const [resultado, action, estaEnviando] = useActionState<ResultadoAnalise, FormData>(analisarAjuste, {});
  const [rejeitando, setRejeitando] = useState(false);

  function enviar(decisao: "APROVADA" | "REJEITADA", formulario: HTMLFormElement) {
    const dados = new FormData(formulario);
    dados.set("id", String(id));
    dados.set("decisao", decisao);
    startTransition(() => action(dados));
  }

  return (
    <form
      className={`flex flex-col gap-4 ${className}`}
      // Envio manual (sem action={...}) para o React não limpar o motivo quando a API recusar.
      onSubmit={(evento) => {
        evento.preventDefault();
        enviar(rejeitando ? "REJEITADA" : "APROVADA", evento.currentTarget);
      }}
    >
      {rejeitando && (
        <Textarea
          label="Motivo da rejeição"
          name="motivo"
          required
          autoFocus
          maxLength={500}
          placeholder="Ex.: horário não confere com o registro da portaria."
        />
      )}

      <div className="grid grid-cols-2 gap-3">
        {rejeitando ? (
          <>
            <Button variant="secondary" onClick={() => setRejeitando(false)} disabled={estaEnviando}>
              Cancelar
            </Button>
            <Button type="submit" variant="danger" disabled={estaEnviando}>
              {estaEnviando ? "Enviando..." : "Confirmar"}
            </Button>
          </>
        ) : (
          <>
            <Button variant="danger" onClick={() => setRejeitando(true)} disabled={estaEnviando}>
              Rejeitar
            </Button>
            <Button type="submit" disabled={estaEnviando}>
              {estaEnviando ? "Enviando..." : "Aprovar"}
            </Button>
          </>
        )}
      </div>

      {resultado.mensagemErro && (
        <StatusMessage variant="error" title="Decisão não registrada" description={resultado.mensagemErro} />
      )}
    </form>
  );
}
