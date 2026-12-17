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

/** Resposta de GET /perimetro/vigente (área vigente da unidade do usuário logado). */
export type PerimetroVigente = {
  latitude_centro: number;
  longitude_centro: number;
  /** null quando a área é um polígono. */
  raio_metros: number | null;
  tipo_area: "CIRCULO" | "POLIGONO";
  versao: number;
};

/** Distância em metros entre dois pontos (Haversine, mesma fórmula do servidor). */
export function distanciaEmMetros(latitude1: number, longitude1: number, latitude2: number, longitude2: number) {
  const RAIO_DA_TERRA_METROS = 6371000;
  const radianos = (graus: number) => (graus * Math.PI) / 180;
  const dLat = radianos(latitude2 - latitude1);
  const dLon = radianos(longitude2 - longitude1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radianos(latitude1)) * Math.cos(radianos(latitude2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_DA_TERRA_METROS * Math.asin(Math.sqrt(a));
}
