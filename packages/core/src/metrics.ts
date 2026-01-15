import { MetricDefinition } from './types';

/**
 * Lista de métricas soportadas por defecto. Cada métrica incluye una
 * etiqueta y se asigna a una categoría de visualización. La categoría
 * determina en qué sección del radar/bar chart aparecerá.
 */
export const METRICS: MetricDefinition[] = [
  // Ataque
  { id: 'goals', label: 'Goles', category: 'Ataque' },
  { id: 'assists', label: 'Asistencias', category: 'Ataque' },
  { id: 'shots', label: 'Tiros', category: 'Ataque' },
  { id: 'shots_on_target', label: 'Tiros a puerta', category: 'Ataque' },
  { id: 'xg', label: 'xG', category: 'Ataque' },
  { id: 'xa', label: 'xA', category: 'Ataque' },
  // Creación/Pase
  { id: 'passes_completed', label: 'Pases completados', category: 'Pase' },
  { id: 'pass_accuracy', label: '% Pase', category: 'Pase', isPercentage: true },
  { id: 'key_passes', label: 'Pases clave', category: 'Creación' },
  // Dribbling & duelos
  { id: 'dribbles', label: 'Regates', category: 'Duelos' },
  { id: 'dribble_success', label: '% Éxito regate', category: 'Duelos', isPercentage: true },
  { id: 'duels_won', label: 'Duelos ganados', category: 'Duelos' },
  // Defensa
  { id: 'tackles', label: 'Entradas', category: 'Defensa' },
  { id: 'interceptions', label: 'Intercepciones', category: 'Defensa' },
  { id: 'fouls', label: 'Faltas cometidas', category: 'Defensa' },
  { id: 'yellow_cards', label: 'Tarjetas amarillas', category: 'Defensa' },
  { id: 'red_cards', label: 'Tarjetas rojas', category: 'Defensa' }
];

/**
 * Devuelve la lista de categorías únicas existentes entre las métricas.
 */
export function getCategories(): string[] {
  return Array.from(new Set(METRICS.map((m) => m.category)));
}