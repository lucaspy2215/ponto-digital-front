// Conectivos ignorados ao montar as iniciais (ex.: "Ana de Souza" -> "AS")
const CONECTIVOS = new Set(["da", "das", "de", "di", "do", "dos", "e"]);

export function obterIniciais(nome: string) {
  const partes = nome
    .trim()
    .split(/\s+/)
    .filter((parte) => parte && !CONECTIVOS.has(parte.toLowerCase()));

  return partes
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

type AvatarProps = {
  nome: string;
  className?: string;
};

export function Avatar({ nome, className = "" }: AvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex size-14 shrink-0 items-center justify-center rounded-full bg-green/15 text-lg font-bold text-green-dark ${className}`}
    >
      {obterIniciais(nome)}
    </div>
  );
}
