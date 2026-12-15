/**
 * Área autorizada para bater ponto.
 * ATENÇÃO: cópia do perímetro cadastrado no back-end (tabela `unidades`). Se mudar lá, atualize aqui.
 * Serve só para avisar o usuário antes de tentar: quem decide se a batida vale é sempre o servidor.
 */
export const PERIMETRO = {
  nome: "UNINASSAU Campina Grande",
  latitude: -7.2305051,
  longitude: -35.8866947,
  raioMetros: 200,
  /** Fuso da unidade: define o "hoje" e o mês atual no histórico. */
  fusoHorario: "America/Recife",
};

/** Mesmo limite da API: acima disso o registro é recusado. */
export const PRECISAO_MAXIMA_METROS = 100;

/** Idade máxima de uma localização reaproveitada pelo aparelho (maximumAge do GPS). */
export const AMOSTRA_MAXIMA_SEGUNDOS = 10;

const RAIO_TERRA_METROS = 6_371_000;
const paraRadianos = (graus: number) => (graus * Math.PI) / 180;

/** Distância em metros entre dois pontos (Haversine, mesma fórmula do back-end). */
export function distanciaEmMetros(lat1: number, lon1: number, lat2: number, lon2: number) {
  const dLat = paraRadianos(lat2 - lat1);
  const dLon = paraRadianos(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(paraRadianos(lat1)) * Math.cos(paraRadianos(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_TERRA_METROS * Math.asin(Math.sqrt(a));
}

export function estaDentroDoPerimetro(latitude: number, longitude: number) {
  return distanciaEmMetros(latitude, longitude, PERIMETRO.latitude, PERIMETRO.longitude) <= PERIMETRO.raioMetros;
}
