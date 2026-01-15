import { PlayerStats, MetricDefinition } from './types';
import { METRICS } from './metrics';

/**
 * Normaliza los nombres de columnas de un objeto de jugador para adaptarlos al
 * formato interno. Se pueden añadir aliases aquí si hay fuentes con nombres
 * distintos. Por ejemplo: 'goals_scored' -> 'goals'.
 */
export function unifyColumnNames(obj: Record<string, any>): PlayerStats {
  const mapping: Record<string, keyof PlayerStats> = {
    goals_scored: 'goals',
    assists_total: 'assists',
    shots_total: 'shots',
    shots_on_target_total: 'shots_on_target',
    minutes_played: 'minutes'
    // añadir más si fuese necesario
  };
  const result: any = {};
  for (const [key, value] of Object.entries(obj)) {
    const mappedKey = (mapping as any)[key] ?? key;
    result[mappedKey] = value;
  }
  return result as PlayerStats;
}

/**
 * Filtra jugadores que han jugado menos de un cierto número de minutos.
 */
export function filterByMinMinutes(data: PlayerStats[], minMinutes: number): PlayerStats[] {
  return data.filter((p) => (p.minutes ?? 0) >= minMinutes);
}

/**
 * Normaliza un dataset calculando los valores por 90 minutos. Devuelve un nuevo
 * array donde cada métrica numérica (excepto las proporciones) se ajusta en
 * función de los minutos jugados. Si `minutes` es 0 o no está definida, se
 * mantienen los valores originales.
 */
export function normalizePer90(data: PlayerStats[], metrics: MetricDefinition[] = METRICS): PlayerStats[] {
  return data.map((player) => {
    const minutes = player.minutes ?? 0;
    const result: PlayerStats = { ...player };
    if (!minutes || minutes === 0) {
      return result;
    }
    metrics.forEach((metric) => {
      const id = metric.id as string;
      const value = (player as any)[id];
      if (typeof value === 'number' && !metric.isPercentage && id !== 'minutes') {
        (result as any)[id] = (value * 90) / minutes;
      }
    });
    return result;
  });
}

/**
 * Calcula el percentil de cada métrica para cada jugador respecto al resto del
 * dataset. Devuelve un nuevo array con propiedades `<metric>_percentile` en
 * cada jugador. Los percentiles se calculan en un rango 0–100. Si una métrica
 * es `null` o `undefined` para un jugador, el percentil será `null`.
 */
export function computePercentiles(data: PlayerStats[], metrics: MetricDefinition[] = METRICS): PlayerStats[] {
  // Construir un nuevo array para no mutar los datos de entrada
  const result: PlayerStats[] = data.map((p) => ({ ...p }));
  metrics.forEach((metric) => {
    const id = metric.id as string;
    // Extraer valores válidos
    const values: number[] = result
      .map((p) => (p as any)[id])
      .filter((v): v is number => typeof v === 'number');
    const sorted = values.slice().sort((a, b) => a - b);
    // Función para calcular el percentil de un valor
    const percentile = (v: number): number => {
      const rank = sorted.findIndex((x) => x > v);
      const index = rank === -1 ? sorted.length - 1 : rank;
      return (index / (sorted.length - 1)) * 100;
    };
    result.forEach((p) => {
      const val = (p as any)[id];
      if (typeof val !== 'number') {
        (p as any)[`${id}_percentile`] = null;
        return;
      }
      (p as any)[`${id}_percentile`] = percentile(val);
    });
  });
  return result;
}

/**
 * Aplica normalización completa: unifica nombres de columnas, calcula per90 y
 * percentiles. Se puede elegir el orden de las transformaciones; aquí primero
 * normalizamos per90 y luego percentiles sobre los valores per90 (excepto
 * minutos y porcentajes).
 */
export function normalizeData(data: Record<string, any>[]): PlayerStats[] {
  // Unificar nombres
  const unified: PlayerStats[] = data.map(unifyColumnNames);
  // Calcular per90
  const per90 = normalizePer90(unified);
  // Calcular percentiles
  const withPercentiles = computePercentiles(per90);
  return withPercentiles;
}