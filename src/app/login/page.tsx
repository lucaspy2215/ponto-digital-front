import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";
import { ROUTES } from "@/lib/routes";

export default function LoginPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light">
      <header className="bg-green-dark px-6 pb-24 pt-8 text-white">
        <Link
          href={ROUTES.entry}
          aria-label="Voltar para a escolha de perfil"
          className="mb-8 flex size-12 items-center justify-center rounded-xl bg-white/15 text-2xl font-bold text-white transition-colors active:bg-white/25"
        >
          <span aria-hidden="true">‹</span>
        </Link>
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

        <LoginForm />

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
