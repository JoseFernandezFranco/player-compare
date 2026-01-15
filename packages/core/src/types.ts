/**
 * Interfaces y tipos base para describir las estadísticas de los jugadores.
 */

export interface PlayerInfo {
  player_id: number | string;
  player_name: string;
  team?: string;
  season?: string;
  competition?: string;
  position?: string;
  age?: number;
  photo_url?: string | null;
}

/**
 * Métricas numéricas almacenadas para cada jugador. Todas las propiedades son opcionales
 * porque algunas fuentes pueden no incluir una métrica concreta.
 */
export interface PlayerMetrics {
  minutes?: number;
  goals?: number;
  assists?: number;
  shots?: number;
  shots_on_target?: number;
  xg?: number;
  xa?: number;
  passes_completed?: number;
  pass_accuracy?: number; // 0–1
  key_passes?: number;
  dribbles?: number;
  dribble_success?: number; // 0–1
  tackles?: number;
  interceptions?: number;
  duels_won?: number;
  fouls?: number;
  yellow_cards?: number;
  red_cards?: number;
  [metric: string]: number | undefined;
}

/**
 * Objeto completo por jugador que combina información básica y métricas.
 */
export interface PlayerStats extends PlayerInfo, PlayerMetrics {}

/**
 * Definición de una métrica dentro del sistema. Incluye el id interno,
 * etiqueta para la UI, categoría a la que pertenece y si debe normalizarse por minutos.
 */
export interface MetricDefinition {
  /** Identificador interno que coincide con la clave en PlayerMetrics */
  id: keyof PlayerMetrics;
  /** Nombre legible que se muestra en la UI */
  label: string;
  /** Categoría a la que pertenece esta métrica (Ataque, Pase, Defensa, Creación, Duelos) */
  category: string;
  /** Indica si esta métrica es un porcentaje (0–1) */
  isPercentage?: boolean;
}