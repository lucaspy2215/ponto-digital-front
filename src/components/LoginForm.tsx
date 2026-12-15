"use client";

import { useActionState } from "react";
import { fazerLogin, type EstadoLogin } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const estadoInicial: EstadoLogin = {};

export function LoginForm() {
  const [estado, action, estaCarregando] = useActionState(fazerLogin, estadoInicial);
  const erroGeral = estado.mensagemErro && !estado.campo ? estado.mensagemErro : undefined;

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <Input
        label="Matrícula"
        name="matricula"
        inputMode="numeric"
        autoComplete="username"
        maxLength={20}
        defaultValue={estado.matricula}
        error={estado.campo === "matricula" ? estado.mensagemErro : undefined}
      />

      <div className="flex flex-col gap-3">
        <Input
          label="Senha"
          name="senha"
          type="password"
          autoComplete="current-password"
          maxLength={72}
          error={estado.campo === "senha" ? estado.mensagemErro : undefined}
        />
        <p className="text-sm text-gray-500">Use a senha da sua conta institucional.</p>
      </div>

      {erroGeral && (
        <p role="alert" className="text-sm text-red">
          {erroGeral}
        </p>
      )}

      <Button type="submit" disabled={estaCarregando}>
        {estaCarregando ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
