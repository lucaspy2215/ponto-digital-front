type CampusMapProps = {
  /** Onde desenhar o marcador "Você": no centro da área, fora dela (em vermelho) ou sem marcador. */
  userLocation?: "inside" | "outside";
  className?: string;
};

const MARCADOR_STYLES = {
  inside: { posicao: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2", cor: "text-green-dark", ponto: "bg-green" },
  outside: { posicao: "bottom-10 left-4", cor: "text-red", ponto: "bg-red" },
};

/** Desenho ilustrativo da área autorizada da faculdade (não é um mapa real). */
export function CampusMap({ userLocation, className = "" }: CampusMapProps) {
  const marcador = userLocation ? MARCADOR_STYLES[userLocation] : null;

  return (
    <figure className={`relative rounded-2xl border border-gray-200 bg-green/10 p-4 ${className}`}>
      <figcaption className="text-sm text-gray-500">Área autorizada da faculdade (desenho ilustrativo)</figcaption>

      <div
        aria-hidden="true"
        className="relative mx-6 mt-2 grid h-56 grid-cols-12 grid-rows-6 gap-y-4 rounded-2xl border-2 border-green bg-green/15 p-8"
      >
        <span className="col-span-4 row-span-2 rounded-lg bg-green/25" />
        <span className="col-span-3 col-start-9 row-span-2 rounded-lg bg-green/25" />
        <span className="col-span-5 row-span-2 row-start-4 rounded-lg bg-green/25" />
        <span className="col-span-3 col-start-9 row-span-3 row-start-4 rounded-lg bg-green/25" />
      </div>

      {/* Fica no figure (e não dentro da área) para poder ser desenhado do lado de fora. */}
      {marcador && (
        <span
          aria-hidden="true"
          className={`absolute flex items-center gap-1.5 text-sm font-semibold ${marcador.posicao} ${marcador.cor}`}
        >
          <span className={`size-4 rounded-full border-2 border-white ${marcador.ponto}`} />
          Você
        </span>
      )}
    </figure>
  );
}
