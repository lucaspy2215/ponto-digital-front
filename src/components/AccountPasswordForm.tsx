"use client";

import { startTransition, useActionState } from "react";
import { redefinirSenhaDoVinculo, type ResultadoAlteracaoVinculo } from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusMessage } from "@/components/ui/StatusMessage";

/** Define uma nova senha para a conta; o campo é limpo a cada envio. */
export function AccountPasswordForm({ id, className = "" }: { id: number; className?: string }) {
  const [resultado, action, estaEnviando] = useActionState<ResultadoAlteracaoVinculo, FormData>(
    redefinirSenhaDoVinculo,
    {},
  );

  return (
    <form
      className={`flex flex-col gap-4 ${className}`}
      onSubmit={(evento) => {
        evento.preventDefault();
        const formulario = evento.currentTarget;
        const dados = new FormData(formulario);
        dados.set("id", String(id));
        startTransition(() => action(dados));
        // A senha já está em `dados`; não deixa a senha digitada na tela.
        formulario.reset();
      }}
    >
      <Input
        label="Nova senha"
        name="senha"
        type="password"
        required
        minLength={8}
        maxLength={72}
        autoComplete="new-password"
        error={resultado.mensagemErro}
      />
      <p className="-mt-2 text-sm text-gray-500">Mínimo de 8 caracteres, com letras e números.</p>

      <Button type="submit" variant="secondary" disabled={estaEnviando}>
        {estaEnviando ? "Salvando..." : "Redefinir senha"}
      </Button>

      {resultado.sucesso && <StatusMessage variant="success" title={resultado.sucesso} />}
    </form>
  );
}
