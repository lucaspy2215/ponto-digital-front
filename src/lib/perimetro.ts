/**
 * Dados da unidade usados na exibição. O perímetro (centro e raio) NÃO fica no front:
 * quem decide se a batida está dentro da área é o servidor, com a versão vigente cadastrada pelo Admin.
 */
export const PERIMETRO = {
  nome: "UNINASSAU Campina Grande",
  /** Fuso da unidade: define o "hoje" e o mês atual no histórico. Cópia do back (a API não devolve o fuso). */
  fusoHorario: "America/Recife",
};

/** Mesmo limite da API: acima disso o registro é recusado. */
export const PRECISAO_MAXIMA_METROS = 100;

/** Idade máxima de uma localização reaproveitada pelo aparelho (maximumAge do GPS). */
export const AMOSTRA_MAXIMA_SEGUNDOS = 10;
