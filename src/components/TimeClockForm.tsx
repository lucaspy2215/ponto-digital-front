"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { registrarPonto, type ResultadoRegistroPonto } from "@/app/actions/ponto";
import { Button } from "@/components/ui/Button";
import { CampusMap } from "@/components/CampusMap";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StatusCard } from "@/components/ui/StatusCard";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { TimeClockSuccessModal } from "@/components/TimeClockSuccessModal";
import type { TipoBatida } from "@/lib/api";
import { AMOSTRA_MAXIMA_SEGUNDOS, estaDentroDoPerimetro, PRECISAO_MAXIMA_METROS } from "@/lib/perimetro";

const OPCOES_TIPO = [
  { value: "ENTRADA", label: "Entrada" },
  { value: "SAIDA", label: "Saída" },
] as const;

type Localizacao =
  | { status: "buscando" }
  | { status: "erro"; permissaoNegada: boolean }
  | { status: "ok"; latitude: number; longitude: number; precisaoMetros: number };

/** Situação da tela, da mais impeditiva para a liberada. */
type Situacao = "sem-internet" | "aguardando" | "permissao-negada" | "indisponivel" | "precisao-baixa" | "fora" | "dentro";

const SEM_INTERNET = { badge: "Sem internet", texto: "A batida não é confirmada. Nada é gravado sem resposta do servidor." };

export function TimeClockForm() {
  const [tipo, setTipo] = useState<TipoBatida>("ENTRADA");
  const localizacao = useLocalizacao();
  const online = useOnline();
  const agora = useRelogio();
  const chaveIdempotencia = useRef<string | null>(null);
  // Id do registro cuja confirmação o usuário já fechou (o modal não reabre para ele).
  const [registroFechadoId, setRegistroFechadoId] = useState<number | null>(null);

  const [resultado, action, estaEnviando] = useActionState<ResultadoRegistroPonto>(async () => {
    if (localizacao.status !== "ok") return { mensagemErro: "Aguarde a localização para registrar." };

    // Gera a chave na primeira tentativa e reaproveita nas seguintes até dar certo.
    chaveIdempotencia.current ??= crypto.randomUUID();
    try {
      const novoResultado = await registrarPonto({
        tipo,
        latitude: localizacao.latitude,
        longitude: localizacao.longitude,
        precisaoMetros: localizacao.precisaoMetros,
        chaveIdempotencia: chaveIdempotencia.current,
      });
      if (novoResultado.registro) chaveIdempotencia.current = null;
      return novoResultado;
    } catch {
      // A chamada nem chegou ao servidor do app (ex.: celular sem internet).
      return { codigoErro: "SEM_CONEXAO" };
    }
  }, {});

  const situacao = descobrirSituacao(localizacao, online);
  const registroConfirmado = resultado.registro?.id === registroFechadoId ? undefined : resultado.registro;

  return (
    <>
      {situacao === "fora" ? (
        <ForaDaArea />
      ) : (
        <form action={action} className="mt-8 flex flex-col">
          <SegmentedControl name="tipo" label="Tipo de registro" options={OPCOES_TIPO} value={tipo} onChange={setTipo} />

          <div className="mt-6">
            <p className="text-lg font-bold text-gray-900">
              Prévia: {agora ? `${agora.toLocaleDateString("pt-BR")} · ${agora.toLocaleTimeString("pt-BR")}` : "--"}
            </p>
            <p className="mt-1 text-gray-500">O horário definitivo é gravado pelo servidor e aparece no comprovante.</p>
          </div>

          <StatusLocalizacao className="mt-4" situacao={situacao} localizacao={localizacao} />
          <CampusMap className="mt-6" userLocation={situacao === "dentro" ? "inside" : undefined} />

          <Button type="submit" size="lg" className="mt-9" disabled={situacao !== "dentro" || estaEnviando}>
            {estaEnviando ? "Registrando..." : `Confirmar ${tipo === "ENTRADA" ? "entrada" : "saída"}`}
          </Button>

          <ErroRegistro className="mt-4" resultado={resultado} />

          <p className="mt-5 text-center text-gray-500">
            Confira o tipo antes de confirmar. O aplicativo evita registro duplicado se você tocar mais de uma vez.
          </p>
        </form>
      )}

      {/* Fora do <form>: o modal tem os próprios formulários de navegação. */}
      <TimeClockSuccessModal
        registro={registroConfirmado}
        onClose={() => setRegistroFechadoId(resultado.registro?.id ?? null)}
      />
    </>
  );
}

function descobrirSituacao(localizacao: Localizacao, online: boolean): Situacao {
  if (!online) return "sem-internet";
  if (localizacao.status === "buscando") return "aguardando";
  if (localizacao.status === "erro") return localizacao.permissaoNegada ? "permissao-negada" : "indisponivel";
  if (localizacao.precisaoMetros > PRECISAO_MAXIMA_METROS) return "precisao-baixa";
  return estaDentroDoPerimetro(localizacao.latitude, localizacao.longitude) ? "dentro" : "fora";
}

/** Tela exibida enquanto o usuário está fora da área: sem formulário, só o aviso e o mapa. */
function ForaDaArea() {
  return (
    <div className="mt-6 flex flex-col">
      <StatusMessage
        variant="error"
        title="Você está fora da área autorizada da faculdade."
        description="Aproxime-se para registrar. Nenhuma batida foi gravada e nenhum comprovante foi gerado."
      />
      <CampusMap className="mt-6" userLocation="outside" />

      {/* A tela de ajuste ainda não existe: texto sem link por enquanto. */}
      <p className="mt-8 text-center text-xl font-semibold text-green-dark">Solicitar ajuste de ponto</p>
    </div>
  );
}

function StatusLocalizacao({
  situacao,
  localizacao,
  className,
}: {
  situacao: Exclude<Situacao, "fora">;
  localizacao: Localizacao;
  className?: string;
}) {
  switch (situacao) {
    case "sem-internet":
      return (
        <StatusCard className={className} badge={SEM_INTERNET.badge} badgeVariant="warning">
          {SEM_INTERNET.texto}
        </StatusCard>
      );
    case "aguardando":
      return (
        <StatusCard className={className} badge="Aguardando localização" badgeVariant="neutral">
          Obtendo sua localização. A confirmação fica indisponível até lá.
        </StatusCard>
      );
    case "permissao-negada":
      return (
        <StatusCard className={className} badge="Permissão negada" badgeVariant="error">
          Permita o acesso à localização nas configurações do celular.
        </StatusCard>
      );
    case "indisponivel":
      return (
        <StatusCard className={className} badge="Localização indisponível" badgeVariant="error">
          Não foi possível obter sua localização. Tente novamente.
        </StatusCard>
      );
    case "precisao-baixa":
      return (
        <StatusCard className={className} badge="Precisão insuficiente" badgeVariant="warning">
          Tente novamente em local com melhor sinal, longe de paredes e metal.
        </StatusCard>
      );
    case "dentro": {
      const precisao = localizacao.status === "ok" ? Math.round(localizacao.precisaoMetros) : 0;
      return (
        <StatusMessage
          className={className}
          title="Localização validada"
          description={`Dentro da área autorizada · precisão ${precisao} m`}
        />
      );
    }
  }
}

/** Erro devolvido ao tentar registrar (o servidor é quem decide se a batida vale). */
function ErroRegistro({ resultado, className }: { resultado: ResultadoRegistroPonto; className?: string }) {
  if (resultado.codigoErro === "SEM_CONEXAO") {
    return (
      <StatusCard className={className} badge={SEM_INTERNET.badge} badgeVariant="warning">
        {SEM_INTERNET.texto}
      </StatusCard>
    );
  }

  if (resultado.codigoErro === "FORA_DO_PERIMETRO") {
    return (
      <StatusMessage
        className={className}
        variant="error"
        title="Você está fora da área autorizada da faculdade."
        description="Não registramos esta batida e nenhum comprovante foi gerado."
      />
    );
  }

  if (!resultado.mensagemErro) return null;
  return <StatusMessage className={className} variant="error" title="Não foi possível registrar" description={resultado.mensagemErro} />;
}

/** Acompanha a posição do aparelho enquanto a tela está aberta. */
function useLocalizacao(): Localizacao {
  const [localizacao, setLocalizacao] = useState<Localizacao>({ status: "buscando" });

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      queueMicrotask(() => setLocalizacao({ status: "erro", permissaoNegada: false }));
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
      (erro) => setLocalizacao({ status: "erro", permissaoNegada: erro.code === erro.PERMISSION_DENIED }),
      { enableHighAccuracy: true, maximumAge: AMOSTRA_MAXIMA_SEGUNDOS * 1000 },
    );

    return () => navigator.geolocation.clearWatch(id);
  }, []);

  return localizacao;
}

/** Indica se o aparelho está conectado. No servidor considera conectado. */
function useOnline() {
  return useSyncExternalStore(
    (avisar) => {
      window.addEventListener("online", avisar);
      window.addEventListener("offline", avisar);
      return () => {
        window.removeEventListener("online", avisar);
        window.removeEventListener("offline", avisar);
      };
    },
    () => navigator.onLine,
    () => true,
  );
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
