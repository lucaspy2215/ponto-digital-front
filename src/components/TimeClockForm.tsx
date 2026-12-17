"use client";

import Link from "next/link";
import { Suspense, use, useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { registrarPonto, type ResultadoRegistroPonto } from "@/app/actions/ponto";
import { Button } from "@/components/ui/Button";
import { CampusMap } from "@/components/CampusMap";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StatusCard } from "@/components/ui/StatusCard";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { TimeClockSuccessModal } from "@/components/TimeClockSuccessModal";
import type { TipoBatida } from "@/lib/api";
import {
  AMOSTRA_MAXIMA_SEGUNDOS,
  PRECISAO_MAXIMA_METROS,
  distanciaEmMetros,
  type PerimetroVigente,
} from "@/lib/perimetro";
import { ROUTES } from "@/lib/routes";

const OPCOES_TIPO = [
  { value: "ENTRADA", label: "Entrada" },
  { value: "SAIDA", label: "Saída" },
] as const;

type Localizacao =
  | { status: "buscando" }
  | { status: "erro"; permissaoNegada: boolean }
  | { status: "ok"; latitude: number; longitude: number; precisaoMetros: number };

/**
 * Situação da localização no aparelho, da mais impeditiva para a liberada.
 * "capturada" só quer dizer que há posição com boa precisão: dentro ou fora da área quem decide é o servidor.
 */
type Situacao = "sem-internet" | "aguardando" | "permissao-negada" | "indisponivel" | "precisao-baixa" | "capturada";

const SEM_INTERNET = { badge: "Sem internet", texto: "A batida não é confirmada. Nada é gravado sem resposta do servidor." };

type TimeClockFormProps = {
  /** Área vigente lida do servidor; null quando não foi possível obter. */
  perimetro: Promise<PerimetroVigente | null>;
};

export function TimeClockForm({ perimetro }: TimeClockFormProps) {
  const [tipo, setTipo] = useState<TipoBatida>("ENTRADA");
  const localizacao = useLocalizacao();
  const online = useOnline();
  const agora = useRelogio();
  const chaveIdempotencia = useRef<string | null>(null);
  // Id do registro cuja confirmação o usuário já fechou (o modal não reabre para ele).
  const [registroFechadoId, setRegistroFechadoId] = useState<number | null>(null);
  // Resposta "fora da área" que o usuário já dispensou para tentar de novo.
  const [foraDispensado, setForaDispensado] = useState<ResultadoRegistroPonto | null>(null);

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
  const foraDaArea = resultado.codigoErro === "FORA_DO_PERIMETRO" && resultado !== foraDispensado;

  return (
    <>
      {foraDaArea ? (
        <ForaDaArea onTentarDeNovo={() => setForaDispensado(resultado)} />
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
          <Suspense fallback={<CampusMap className="mt-6" />}>
            <AreaEstimada
              perimetro={perimetro}
              localizacao={situacao === "capturada" ? localizacao : undefined}
              confirmado={Boolean(resultado.registro)}
            />
          </Suspense>

          <Button type="submit" size="lg" className="mt-9" disabled={situacao !== "capturada" || estaEnviando}>
            {estaEnviando ? "Registrando..." : `Confirmar ${tipo === "ENTRADA" ? "entrada" : "saída"}`}
          </Button>

          {resultado !== foraDispensado && <ErroRegistro className="mt-4" resultado={resultado} />}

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
  return "capturada";
}

/** Tela exibida quando o servidor recusa a batida por estar fora da área: aviso, mapa e nova tentativa. */
function ForaDaArea({ onTentarDeNovo }: { onTentarDeNovo: () => void }) {
  return (
    <div className="mt-6 flex flex-col">
      <StatusMessage
        variant="error"
        title="Você está fora da área autorizada da faculdade."
        description="Aproxime-se para registrar. Nenhuma batida foi gravada e nenhum comprovante foi gerado."
      />
      <CampusMap className="mt-6" userLocation="outside" />

      <Button size="lg" className="mt-8" onClick={onTentarDeNovo}>
        Tentar novamente
      </Button>
      <Link href={ROUTES.adjustment} className="mt-6 text-center text-xl font-semibold text-green-dark">
        Solicitar ajuste de ponto
      </Link>
    </div>
  );
}

/**
 * Aviso antes da batida, comparando a posição do aparelho com a área vigente do servidor.
 * É só uma estimativa: o botão continua liberado e o servidor confere de novo ao confirmar.
 */
function AreaEstimada({
  perimetro,
  localizacao,
  confirmado,
}: {
  perimetro: Promise<PerimetroVigente | null>;
  localizacao?: Localizacao;
  confirmado: boolean;
}) {
  const area = use(perimetro);
  if (confirmado) return <CampusMap className="mt-6" userLocation="inside" />;
  // Polígono: sem estimativa no front (só o servidor avalia a área); a tela segue sem o aviso.
  if (!area || area.raio_metros === null || localizacao?.status !== "ok") return <CampusMap className="mt-6" />;
  const raio = area.raio_metros;

  const distancia = distanciaEmMetros(
    localizacao.latitude,
    localizacao.longitude,
    area.latitude_centro,
    area.longitude_centro,
  );
  const dentro = distancia <= raio;

  return (
    <>
      {!dentro && (
        <StatusCard className="mt-4" badge="Provavelmente fora da área" badgeVariant="warning">
          Você está a cerca de {Math.round(distancia)} m do centro; a área vai até {raio} m. Aproxime-se
          antes de confirmar.
        </StatusCard>
      )}
      <CampusMap className="mt-6" userLocation={dentro ? "inside" : "outside"} />
    </>
  );
}

function StatusLocalizacao({
  situacao,
  localizacao,
  className,
}: {
  situacao: Situacao;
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
    case "capturada": {
      const precisao = localizacao.status === "ok" ? Math.round(localizacao.precisaoMetros) : 0;
      return (
        <StatusMessage
          className={className}
          title="Localização capturada"
          description={`Precisão ${precisao} m · o servidor confere se você está na área autorizada ao confirmar.`}
        />
      );
    }
  }
}

/** Erro devolvido ao tentar registrar (fora da área tem tela própria, ForaDaArea). */
function ErroRegistro({ resultado, className }: { resultado: ResultadoRegistroPonto; className?: string }) {
  if (resultado.codigoErro === "SEM_CONEXAO") {
    return (
      <StatusCard className={className} badge={SEM_INTERNET.badge} badgeVariant="warning">
        {SEM_INTERNET.texto}
      </StatusCard>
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
