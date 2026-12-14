type CampusMapProps = {
  /** Mostra o marcador "Você" no centro da área. */
  showUser?: boolean;
  className?: string;
};

/** Desenho ilustrativo da área autorizada da faculdade (não é um mapa real). */
export function CampusMap({ showUser = true, className = "" }: CampusMapProps) {
  return (
    <figure className={`rounded-2xl border border-gray-200 bg-green/10 p-4 ${className}`}>
      <figcaption className="text-sm text-gray-500">Área autorizada da faculdade (desenho ilustrativo)</figcaption>

      <div
        aria-hidden="true"
        className="relative mx-6 mt-2 grid h-56 grid-cols-12 grid-rows-6 gap-y-4 rounded-2xl border-2 border-green bg-green/15 p-8"
      >
        <span className="col-span-4 row-span-2 rounded-lg bg-green/25" />
        <span className="col-span-3 col-start-9 row-span-2 rounded-lg bg-green/25" />
        <span className="col-span-5 row-span-2 row-start-4 rounded-lg bg-green/25" />
        <span className="col-span-3 col-start-9 row-span-3 row-start-4 rounded-lg bg-green/25" />

        {showUser && (
          <span className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 text-sm font-semibold text-green-dark">
            <span className="size-4 rounded-full border-2 border-white bg-green" />
            Você
          </span>
        )}
      </div>
    </figure>
  );
}
