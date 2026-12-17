"use client";

import { useActionState } from "react";
import { iniciarAnalise, type ResultadoAnalise } from "@/app/actions/rh";
import { Button } from "@/components/ui/Button";
import { StatusMessage } from "@/components/ui/StatusMessage";

type AdjustmentStartReviewProps = {
  id: number;
  className?: string;
};

/** Botão "Iniciar análise" de uma solicitação pendente: o RH assume o pedido antes de aprovar ou rejeitar. */
export function AdjustmentStartReview({ id, className = "" }: AdjustmentStartReviewProps) {
  const [resultado, action, estaEnviando] = useActionState<ResultadoAnalise, FormData>(iniciarAnalise, {});

  return (
    <form action={action} className={`flex flex-col gap-4 ${className}`}>
      <input type="hidden" name="id" value={id} />
      <Button type="submit" disabled={estaEnviando}>
        {estaEnviando ? "Enviando..." : "Iniciar análise"}
      </Button>
      <p className="text-sm text-gray-500">O colaborador passa a ver o pedido como “em análise”.</p>

      {resultado.mensagemErro && (
        <StatusMessage variant="error" title="Análise não iniciada" description={resultado.mensagemErro} />
      )}
    </form>
  );
}
