import fs from 'fs-extra';
import path from 'path';
import axios from 'axios';
import { PlayerStats, PlayerInfo } from '@playercompare/core';
import { DataProvider, SearchFilters } from './index';
import { unifyColumnNames } from '@playercompare/core';

const CACHE_DIR = path.join(process.cwd(), '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'statsbomb_players.json');

/** URL de ejemplo para StatsBomb Open Data. En la práctica, StatsBomb no ofrece
 * un endpoint de estadísticas agregadas de jugadores en su open data; los datos
 * deben agregarse a partir de eventos. Por simplicidad utilizamos un dataset
 * preprocesado almacenado en este repositorio como fallback. Si en un futuro
 * existe una API o dataset de agregados, actualiza esta constante.
 */
const REMOTE_DATA_URL =
  'https://raw.githubusercontent.com/your-user/nonexistent-repo/master/statsbomb_players_agg.json';

/**
 * Carga los datos de StatsBomb. Primero intenta leer del caché; si no existe,
 * intenta descargar un dataset remoto. Si no se puede acceder al remoto,
 * utiliza el dataset de ejemplo localizado en `data/sample/players.json`.
 */
async function loadStatsBombData(): Promise<PlayerStats[]> {
  // Si existe el cache
  try {
    if (await fs.pathExists(CACHE_FILE)) {
      const raw = await fs.readJson(CACHE_FILE);
      return raw as PlayerStats[];
    }
  } catch (error) {
    // Continuar con otra fuente
  }
  // Intentar descargar
  try {
    const response = await axios.get(REMOTE_DATA_URL, { timeout: 5000 });
    const data = response.data as PlayerStats[];
    await fs.ensureDir(CACHE_DIR);
    await fs.writeJson(CACHE_FILE, data);
    return data;
  } catch (error) {
    // Usar dataset local de ejemplo
    const samplePath = path.join(process.cwd(), 'data', 'sample', 'players.json');
    const sample = await fs.readJson(samplePath);
    return sample as PlayerStats[];
  }
}

/**
 * Filtra jugadores en base a los criterios de búsqueda.
 */
function applyFilters(players: PlayerStats[], filters?: SearchFilters): PlayerStats[] {
  return players.filter((player) => {
    if (!filters) return true;
    if (filters.season && player.season !== filters.season) return false;
    if (filters.competition && player.competition !== filters.competition) return false;
    if (filters.position && player.position !== filters.position) return false;
    if (filters.minMinutes && (player.minutes ?? 0) < filters.minMinutes) return false;
    return true;
  });
}

/**
 * Provider StatsBomb: carga datos preprocesados y ofrece métodos para
 * obtener y buscar jugadores. La carga se realiza una vez y se almacena en
 * memoria para mejorar el rendimiento.
 */
class StatsBombProvider implements DataProvider {
  private _loaded: boolean = false;
  private _players: PlayerStats[] = [];

  private async ensureLoaded(): Promise<void> {
    if (!this._loaded) {
      const raw = await loadStatsBombData();
      // unificar columnas
      this._players = raw.map((p) => unifyColumnNames(p));
      this._loaded = true;
    }
  }

  async getPlayers(filters?: SearchFilters): Promise<PlayerStats[]> {
    await this.ensureLoaded();
    return applyFilters(this._players, filters);
  }

  async searchPlayers(query: string, filters?: SearchFilters): Promise<PlayerInfo[]> {
    await this.ensureLoaded();
    const normalizedQuery = query.toLowerCase();
    const filtered = applyFilters(this._players, filters);
    return filtered
      .filter((p) => p.player_name.toLowerCase().includes(normalizedQuery))
      .map((p) => ({
        player_id: p.player_id,
        player_name: p.player_name,
        team: p.team,
        season: p.season,
        competition: p.competition,
        position: p.position,
        age: p.age,
        photo_url: p.photo_url ?? null
      }));
  }

  async getPlayerStats(playerIds: (number | string)[], filters?: SearchFilters): Promise<PlayerStats[]> {
    await this.ensureLoaded();
    const filtered = applyFilters(this._players, filters);
    return filtered.filter((p) => playerIds.includes(p.player_id));
  }
}

export const statsBombProvider = new StatsBombProvider();