import { Button } from "@/components/Button";
import { Input } from "@/components/Input";

export default function LoginPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light">
      <header className="bg-green-dark px-6 pb-24 pt-24 text-white">
        <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-white text-2xl font-bold text-green-dark">
          PU
        </div>
        <h1 className="text-4xl font-bold">Projeto UNINASSAU</h1>
        <p className="mt-3 text-lg text-white/90">
          Registro de ponto pelo celular, com validação de localização dentro da faculdade.
        </p>
      </header>

      <section className="mx-4 -mt-12 rounded-3xl bg-white px-8 pb-24 pt-10 shadow-lg">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">Acesse sua conta</h2>

        <form className="flex flex-col gap-5">
          <Input label="Matrícula" name="matricula" inputMode="numeric" autoComplete="username" />

          <div className="flex flex-col gap-3">
            <Input label="Senha" name="senha" type="password" autoComplete="current-password" />
            <p className="text-sm text-gray-500">Use a senha da sua conta institucional.</p>
          </div>

          <Button type="submit">Entrar</Button>
        </form>

        <div className="mt-8 flex flex-col items-center gap-2 text-center">
          <a href="#" className="text-lg font-semibold text-green-dark">
            Esqueci minha senha
          </a>
          <p className="text-sm text-gray-500">Problemas de acesso? Fale com a TI.</p>
        </div>
      </section>
    </main>
  );
}
