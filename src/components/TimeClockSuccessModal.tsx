"use client";

import { useEffect, useRef } from "react";
import Form from "next/form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DetailsCard } from "@/components/ui/DetailsCard";
import type { RespostaRegistroPonto, StatusComprovante } from "@/lib/api";
import { ROUTES } from "@/lib/routes";

const TIPO_BATIDA = { ENTRADA: "Entrada", SAIDA: "Saída" } as const;

const SITUACAO_COMPROVANTE: Record<StatusComprovante, { texto: string; variant: "success" | "warning" | "error" }> = {
  PENDENTE: { texto: "Comprovante: em processamento", variant: "warning" },
  GERADO: { texto: "Comprovante: disponível", variant: "success" },
  FALHA: { texto: "Comprovante: falha ao gerar, tente abrir novamente", variant: "error" },
};

type TimeClockSuccessModalProps = {
  registro: RespostaRegistroPonto | undefined;
  onClose: () => void;
};

/** Tela cheia de confirmação exibida após o servidor registrar o ponto. */
export function TimeClockSuccessModal({ registro, onClose }: TimeClockSuccessModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (registro && !dialog?.open) dialog?.showModal();
    if (!registro && dialog?.open) dialog.close();
  }, [registro]);

  const tipo = registro ? TIPO_BATIDA[registro.tipo] : "";
  const comprovante = registro?.comprovante ? SITUACAO_COMPROVANTE[registro.comprovante.status] : null;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="titulo-ponto-registrado"
      className="fixed inset-0 size-full max-h-none max-w-none bg-green-light backdrop:bg-black/30"
    >
      {registro && (
        <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-6 py-16">
          <IconeConfirmado />

          <h2 id="titulo-ponto-registrado" className="mt-8 text-center text-3xl font-bold text-gray-900">
            Ponto registrado
          </h2>
          <p className="mt-2 text-center text-lg text-gray-500">{tipo} confirmada pelo servidor</p>

          <DetailsCard
            className="mt-6"
            items={[
              { label: "Tipo", value: tipo },
              { label: "Data e hora", value: registro.horario_local.replace(" ", " às ") },
              { label: "Fuso", value: descreverFuso(registro) },
              { label: "Protocolo", value: registro.protocolo },
              { label: "Situação", value: "Confirmado" },
            ]}
          />

          {registro.borda_incerta && (
            <p className="mt-4 text-gray-500">
              Você estava perto do limite da área. O registro foi aceito e fica marcado como borda incerta.
            </p>
          )}

          {comprovante && (
            <Badge className="mt-4 self-start" variant={comprovante.variant}>
              {comprovante.texto}
            </Badge>
          )}

          {/* Navegação nativa: a rota devolve o PDF como download. */}
          <form action={`/comprovantes/${registro.id}`} className="mt-5">
            <Button type="submit">Ver comprovante PDF</Button>
          </form>

          <Form action={ROUTES.home} className="mt-4">
            <Button type="submit" variant="secondary">
              Voltar ao início
            </Button>
          </Form>
        </div>
      )}
    </dialog>
  );
}

function IconeConfirmado() {
  return (
    <div className="mx-auto flex size-28 items-center justify-center rounded-full bg-green text-white">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="size-14">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </div>
  );
}

/**
 * A API não devolve o nome do fuso; calculamos a diferença para o UTC comparando
 * o horário local ("dd/MM/yyyy HH:mm:ss") com o instante em UTC.
 */
function descreverFuso({ horario_local, instante_utc }: RespostaRegistroPonto) {
  const [data, hora] = horario_local.split(" ");
  const [dia, mes, ano] = data.split("/");
  const localComoUtc = Date.parse(`${ano}-${mes}-${dia}T${hora}Z`);
  const minutos = Math.round((localComoUtc - Date.parse(instante_utc)) / 60_000);
  if (Number.isNaN(minutos)) return "—";

  const sinal = minutos < 0 ? "−" : "+";
  const horas = String(Math.floor(Math.abs(minutos) / 60)).padStart(2, "0");
  const resto = String(Math.abs(minutos) % 60).padStart(2, "0");
  return `UTC${sinal}${horas}:${resto}`;
}
