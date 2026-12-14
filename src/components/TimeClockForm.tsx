"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { registrarPonto, type ResultadoRegistroPonto } from "@/app/actions/ponto";
import { Button } from "@/components/Button";
import { CampusMap } from "@/components/CampusMap";
import { SegmentedControl } from "@/components/SegmentedControl";
import { StatusMessage } from "@/components/StatusMessage";
import { TimeClockSuccessModal } from "@/components/TimeClockSuccessModal";
import type { TipoBatida } from "@/lib/api";

const OPCOES_TIPO = [
  { value: "ENTRADA", label: "Entrada" },
  { value: "SAIDA", label: "Saída" },
] as const;

// Mesmo limite da API: acima disso o registro é recusado.
const PRECISAO_MAXIMA_METROS = 100;

type Localizacao =
  | { status: "buscando" }
  | { status: "erro"; mensagem: string }
  | { status: "ok"; latitude: number; longitude: number; precisaoMetros: number };

export function TimeClockForm() {
  const [tipo, setTipo] = useState<TipoBatida>("ENTRADA");
  const localizacao = useLocalizacao();
  const agora = useRelogio();
  const chaveIdempotencia = useRef<string | null>(null);
  // Id do registro cuja confirmação o usuário já fechou (o modal não reabre para ele).
  const [registroFechadoId, setRegistroFechadoId] = useState<number | null>(null);

  const [resultado, action, estaEnviando] = useActionState<ResultadoRegistroPonto>(async () => {
    if (localizacao.status !== "ok") return { mensagemErro: "Aguarde a localização para registrar." };

    // Gera a chave na primeira tentativa e reaproveita nas seguintes até dar certo.
    chaveIdempotencia.current ??= crypto.randomUUID();
    const novoResultado = await registrarPonto({
      tipo,
      latitude: localizacao.latitude,
      longitude: localizacao.longitude,
      precisaoMetros: localizacao.precisaoMetros,
      chaveIdempotencia: chaveIdempotencia.current,
    });
    if (novoResultado.registro) chaveIdempotencia.current = null;
    return novoResultado;
  }, {});

  const rotuloTipo = tipo === "ENTRADA" ? "entrada" : "saída";
  const podeEnviar = localizacao.status === "ok" && !estaEnviando;
  const registroConfirmado = resultado.registro?.id === registroFechadoId ? undefined : resultado.registro;

  return (
    <>
      <form action={action} className="mt-8 flex flex-col">
        <SegmentedControl name="tipo" label="Tipo de registro" options={OPCOES_TIPO} value={tipo} onChange={setTipo} />

        <div className="mt-6">
          <p className="text-lg font-bold text-gray-900">
            Prévia: {agora ? `${agora.toLocaleDateString("pt-BR")} · ${agora.toLocaleTimeString("pt-BR")}` : "--"}
          </p>
          <p className="mt-1 text-gray-500">O horário definitivo é gravado pelo servidor e aparece no comprovante.</p>
        </div>

        <StatusLocalizacao className="mt-4" localizacao={localizacao} />
        <CampusMap className="mt-6" showUser={localizacao.status === "ok"} />

        <Button type="submit" size="lg" className="mt-9" disabled={!podeEnviar}>
          {estaEnviando ? "Registrando..." : `Confirmar ${rotuloTipo}`}
        </Button>

        {resultado.mensagemErro && (
          <StatusMessage className="mt-4" variant="error" title="Não foi possível registrar" description={resultado.mensagemErro} />
        )}

        <p className="mt-5 text-center text-gray-500">
          Confira o tipo antes de confirmar. O aplicativo evita registro duplicado se você tocar mais de uma vez.
        </p>
      </form>

      {/* Fora do <form>: o modal tem os próprios formulários de navegação. */}
      <TimeClockSuccessModal
        registro={registroConfirmado}
        onClose={() => setRegistroFechadoId(resultado.registro?.id ?? null)}
      />
    </>
  );
}

function StatusLocalizacao({ localizacao, className }: { localizacao: Localizacao; className?: string }) {
  if (localizacao.status === "buscando") {
    return <StatusMessage className={className} variant="warning" title="Buscando localização..." description="Permita o acesso à localização se o navegador pedir." />;
  }

  if (localizacao.status === "erro") {
    return <StatusMessage className={className} variant="error" title="Localização indisponível" description={localizacao.mensagem} />;
  }

  const precisao = Math.round(localizacao.precisaoMetros);
  if (precisao > PRECISAO_MAXIMA_METROS) {
    return (
      <StatusMessage
        className={className}
        variant="warning"
        title="Precisão baixa"
        description={`Precisão ${precisao} m · tente em local aberto`}
      />
    );
  }

  // A API não informa o perímetro: a área autorizada é confirmada pelo servidor ao registrar.
  return <StatusMessage className={className} title="Localização obtida" description={`Precisão ${precisao} m · área confirmada ao registrar`} />;
}

/** Acompanha a posição do aparelho enquanto a tela está aberta. */
function useLocalizacao(): Localizacao {
  const [localizacao, setLocalizacao] = useState<Localizacao>({ status: "buscando" });

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      queueMicrotask(() => setLocalizacao({ status: "erro", mensagem: "Este navegador não oferece localização." }));
      return;
    }

    const id = navigator.geolocation.watchPosition(
      ({ coords }) =>
        setLocalizacao({
          status: "ok",
          latitude: coords.latitude,
          longitude: coords.longitude,
          precisaoMetros: coords.accuracy,
        }),
      (erro) =>
        setLocalizacao({
          status: "erro",
          mensagem:
            erro.code === erro.PERMISSION_DENIED
              ? "Permita o acesso à localização nas configurações do navegador."
              : "Não foi possível obter sua localização. Tente novamente.",
        }),
      { enableHighAccuracy: true, maximumAge: 10_000 },
    );

    return () => navigator.geolocation.clearWatch(id);
  }, []);

  return localizacao;
}

/** Hora atual atualizada a cada segundo. No servidor é null (evita diferença de horário na hidratação). */
function useRelogio() {
  const segundos = useSyncExternalStore(
    (avisar) => {
      const id = setInterval(avisar, 1000);
      return () => clearInterval(id);
    },
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
  return segundos === null ? null : new Date(segundos * 1000);
}
