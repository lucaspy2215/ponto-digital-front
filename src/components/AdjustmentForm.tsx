"use client";

import { startTransition, useActionState, useState } from "react";
import { solicitarAjuste, type ResultadoSolicitacaoAjuste } from "@/app/actions/ajuste";
import { Button } from "@/components/ui/Button";
import { FileInput } from "@/components/ui/FileInput";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { Textarea } from "@/components/ui/Textarea";
import type { TipoBatida } from "@/lib/api";

const OPCOES_TIPO = [
  { value: "ENTRADA", label: "Entrada" },
  { value: "SAIDA", label: "Saída" },
] as const;

/** Formulário de solicitação de ajuste de ponto (POST /ajustes). */
export function AdjustmentForm({ className = "" }: { className?: string }) {
  const [tipo, setTipo] = useState<TipoBatida>("ENTRADA");
  const [resultado, action, estaEnviando] = useActionState<ResultadoSolicitacaoAjuste, FormData>(solicitarAjuste, {});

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
      {/* key: a cada solicitação criada os campos voltam ao estado inicial. */}
      <div key={resultado.ajuste?.id ?? "novo"} className="flex flex-col gap-5">
        <Input label="Data da batida" name="data" type="date" required />

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold uppercase text-gray-500">Tipo</span>
          <SegmentedControl name="tipo" label="Tipo" options={OPCOES_TIPO} value={tipo} onChange={setTipo} />
        </div>

        <Input label="Horário pretendido" name="horario" type="time" required />

        <Textarea
          label="Motivo"
          name="motivo"
          required
          placeholder="Ex.: cheguei às 8h, mas esqueci de registrar a entrada."
        />

        {/* A API ainda não recebe anexos: o arquivo escolhido não é enviado. */}
        <FileInput label="Evidência (opcional)" name="evidencia" placeholder="+ Anexar arquivo ou print" accept="image/*,.pdf" />
      </div>

      <Button type="submit" size="lg" className="mt-2" disabled={estaEnviando}>
        {estaEnviando ? "Enviando..." : "Enviar solicitação"}
      </Button>

      {resultado.mensagemErro && (
        <StatusMessage variant="error" title="Solicitação não enviada" description={resultado.mensagemErro} />
      )}
      {resultado.ajuste && (
        <StatusMessage title="Solicitação enviada" description={`${resultado.codigo} aguardando análise do RH.`} />
      )}
    </form>
  );
}
