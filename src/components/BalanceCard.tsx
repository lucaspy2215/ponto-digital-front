type BalanceCardProps = {
  /** Saldo em minutos (negativo = horas devidas). null = saldo indisponível. */
  saldoMinutos: number | null;
  className?: string;
};

function formatarSaldo(saldoMinutos: number | null) {
  if (saldoMinutos === null) return { horas: "--h", minutos: "--min" };

  const sinal = saldoMinutos < 0 ? "-" : "+";
  const total = Math.abs(saldoMinutos);
  return { horas: `${sinal}${Math.floor(total / 60)}h`, minutos: `${total % 60}min` };
}

export function BalanceCard({ saldoMinutos, className = "" }: BalanceCardProps) {
  const { horas, minutos } = formatarSaldo(saldoMinutos);

  return (
    <section className={`flex flex-col gap-4 rounded-2xl bg-white px-6 py-5 shadow-sm ${className}`}>
      <h2 className="text-sm font-semibold uppercase text-gray-500">Saldo do banco de horas</h2>

      <div className="mx-auto flex size-48 flex-col items-center justify-center rounded-full border-12 border-green/20">
        <span className="text-5xl font-bold text-gray-900">{horas}</span>
        <span className="text-xl text-gray-500">{minutos}</span>
      </div>

      {saldoMinutos === null && (
        <p className="text-center text-gray-500">
          Saldo indisponível até as regras de jornada serem aprovadas. Não é zero.
        </p>
      )}
    </section>
  );
}
