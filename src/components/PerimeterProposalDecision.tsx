"use client";

import { startTransition, useActionState, useState } from "react";
import { decidirPerimetro, type ResultadoDecisaoPerimetro } from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { Textarea } from "@/components/ui/Textarea";

type PerimeterProposalDecisionProps = {
  id: number;
  className?: string;
};

/**
 * Aprovar / Rejeitar uma proposta de perímetro. Aprovar pede confirmação (a área passa a valer na hora
 * para todas as batidas); Rejeitar pede o motivo antes de enviar.
 */
export function PerimeterProposalDecision({ id, className = "" }: PerimeterProposalDecisionProps) {
  const [resultado, action, estaEnviando] = useActionState<ResultadoDecisaoPerimetro, FormData>(decidirPerimetro, {});
  const [etapa, setEtapa] = useState<"inicio" | "aprovando" | "rejeitando">("inicio");

  return (
    <form
      className={`flex flex-col gap-4 ${className}`}
      // Envio manual (sem action={...}) para o React não limpar o motivo quando a API recusar.
      onSubmit={(evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        dados.set("id", String(id));
        dados.set("decisao", etapa === "rejeitando" ? "rejeitar" : "aprovar");
        startTransition(() => action(dados));
      }}
    >
      {etapa === "rejeitando" && (
        <Textarea
          label="Motivo da rejeição"
          name="motivo"
          required
          autoFocus
          maxLength={255}
          placeholder="Ex.: o centro ficou fora do campus."
        />
      )}

      {etapa === "aprovando" && (
        <StatusMessage
          variant="warning"
          title="Aprovar esta versão?"
          description="Ela passa a valer na hora para todas as batidas da unidade. A versão atual fica no histórico e a decisão vai para a auditoria."
        />
      )}

      {/*
        Keys diferentes: sem elas o React reaproveita o botão "Aprovar" (type=button) como "Confirmar"
        (type=submit) no mesmo clique, e o navegador envia o formulário sem a confirmação.
      */}
      <div className="grid grid-cols-2 gap-3">
        {etapa === "inicio" ? (
          <>
            <Button key="rejeitar" variant="danger" onClick={() => setEtapa("rejeitando")} disabled={estaEnviando}>
              Rejeitar
            </Button>
            <Button key="aprovar" onClick={() => setEtapa("aprovando")} disabled={estaEnviando}>
              Aprovar
            </Button>
          </>
        ) : (
          <>
            <Button key="cancelar" variant="secondary" onClick={() => setEtapa("inicio")} disabled={estaEnviando}>
              Cancelar
            </Button>
            <Button
              key="confirmar"
              type="submit"
              variant={etapa === "rejeitando" ? "danger" : "primary"}
              disabled={estaEnviando}
            >
              {estaEnviando ? "Enviando..." : "Confirmar"}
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
