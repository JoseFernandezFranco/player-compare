export * from './statsbomb';
export * from './local-import';
export * from './api-skeleton';

/**
 * Definición de interfaces para los providers.
 */
import { PlayerStats, PlayerInfo } from '@playercompare/core';

export interface SearchFilters {
  season?: string;
  competition?: string;
  position?: string;
  minMinutes?: number;
}

export interface DataProvider {
  /**
   * Devuelve todos los jugadores disponibles que cumplan los filtros. Cada
   * provider puede implementar paginación si lo requiere.
   */
  getPlayers(filters?: SearchFilters): Promise<PlayerStats[]>;
  /**
   * Busca jugadores por nombre y devuelve información básica. Los filtros se
   * aplican sobre la búsqueda.
   */
  searchPlayers(query: string, filters?: SearchFilters): Promise<PlayerInfo[]>;
  /**
   * Devuelve las estadísticas detalladas de jugadores por id. Algunas
   * implementaciones pueden reutilizar el resultado de getPlayers para mayor
   * eficiencia.
   */
  getPlayerStats(playerIds: (number | string)[], filters?: SearchFilters): Promise<PlayerStats[]>;
}