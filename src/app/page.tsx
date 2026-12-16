import { Avatar } from "@/components/ui/Avatar";
import { ShortcutCard } from "@/components/ui/ShortcutCard";
import { ROUTES } from "@/lib/routes";

// O perfil real vem da conta autenticada; aqui a escolha só leva ao login.
const PERFIS = [
  {
    letra: "C",
    titulo: "Colaborador ou professor",
    descricao: "Registrar ponto, histórico, comprovantes e ajustes",
  },
  {
    letra: "R",
    titulo: "RH",
    descricao: "Analisar ajustes, consultar registros do escopo e exportar",
  },
  {
    letra: "T",
    titulo: "Administrador de TI",
    descricao: "Contas, vínculos, perímetro autorizado e suporte",
  },
];

const PASSOS = [
  "Entre com sua matrícula e senha institucional.",
  "O servidor identifica seu perfil pela conta (RF01, RF11).",
  "O menu mostra somente os recursos liberados para esse perfil.",
];

export default function EntryPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light">
      <header className="bg-green-dark px-6 pb-14 pt-24 text-white">
        <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-white text-2xl font-bold text-green-dark">
          PU
        </div>
        <h1 className="text-4xl font-bold">Projeto UNINASSAU</h1>
        <p className="mt-3 text-lg text-white/90">
          Escolha como você acessa o sistema. Cada perfil vê somente os recursos do seu papel.
        </p>
      </header>

      <div className="flex flex-col gap-8 px-6 pb-12 pt-8">
        <nav aria-label="Perfis de acesso" className="flex flex-col gap-4">
          {PERFIS.map((perfil) => (
            <ShortcutCard
              key={perfil.titulo}
              href={ROUTES.login}
              title={perfil.titulo}
              description={perfil.descricao}
              leading={<Avatar nome={perfil.letra} />}
            />
          ))}
        </nav>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold uppercase text-gray-500">Como começar</h2>
          <ol className="flex flex-col gap-1 text-gray-900">
            {PASSOS.map((passo, i) => (
              <li key={passo}>
                {i + 1} · {passo}
              </li>
            ))}
          </ol>
          <p className="text-sm text-gray-500">
            Protótipo: o acesso por perfil é um atalho de navegação. No sistema real, o perfil vem da conta
            autenticada.
          </p>
        </section>
      </div>
    </main>
  );
}
