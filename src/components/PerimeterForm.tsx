"use client";

import { startTransition, useActionState, useState } from "react";
import { publicarPerimetro, type ResultadoPerimetro } from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusMessage } from "@/components/ui/StatusMessage";

type PerimeterFormProps = {
  /** Id da versão vigente; a API acha a unidade a partir dele. */
  unidadeId: number;
  latitude: number;
  longitude: number;
  raioMetros: number;
  className?: string;
};

/** Nova versão do perímetro (centro e raio). Pede confirmação porque a API ativa a versão na hora. */
export function PerimeterForm({ unidadeId, latitude, longitude, raioMetros, className = "" }: PerimeterFormProps) {
  const [resultado, action, estaEnviando] = useActionState<ResultadoPerimetro, FormData>(publicarPerimetro, {});
  const [confirmando, setConfirmando] = useState(false);
  const erroDe = (campo: ResultadoPerimetro["campo"]) => (resultado.campo === campo ? resultado.mensagemErro : undefined);

  return (
    <form
      className={`flex flex-col gap-5 ${className}`}
      // Envio manual (sem action={...}) para o React não limpar os campos quando a API recusar.
      onSubmit={(evento) => {
        evento.preventDefault();
        if (!confirmando) {
          setConfirmando(true);
          return;
        }
        const dados = new FormData(evento.currentTarget);
        dados.set("id", String(unidadeId));
        startTransition(() => action(dados));
        setConfirmando(false);
      }}
    >
      <Input
        label="Latitude do centro"
        name="latitude_centro"
        inputMode="decimal"
        required
        defaultValue={latitude}
        error={erroDe("latitude_centro")}
      />
      <Input
        label="Longitude do centro"
        name="longitude_centro"
        inputMode="decimal"
        required
        defaultValue={longitude}
        error={erroDe("longitude_centro")}
      />
      <Input
        label="Raio (metros)"
        name="raio_metros"
        type="number"
        inputMode="numeric"
        required
        min={10}
        max={10000}
        step={1}
        defaultValue={raioMetros}
        error={erroDe("raio_metros")}
      />

      {confirmando && (
        <StatusMessage
          variant="warning"
          title="Publicar esta versão?"
          description="Ela passa a valer na hora para todas as batidas da unidade. A versão atual fica no histórico e a alteração vai para a auditoria."
        />
      )}

      {confirmando ? (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => setConfirmando(false)} disabled={estaEnviando}>
            Cancelar
          </Button>
          <Button type="submit" disabled={estaEnviando}>
            Confirmar
          </Button>
        </div>
      ) : (
        <Button type="submit" size="lg" disabled={estaEnviando}>
          {estaEnviando ? "Publicando..." : "Publicar nova versão"}
        </Button>
      )}

      {resultado.mensagemErro && !resultado.campo && (
        <StatusMessage variant="error" title="Versão não publicada" description={resultado.mensagemErro} />
      )}
    </form>
  );
}
