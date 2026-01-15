import fs from 'fs-extra';
import path from 'path';
import { PlayerStats, PlayerInfo } from '@playercompare/core';
import { DataProvider, SearchFilters } from './index';
import { unifyColumnNames } from '@playercompare/core';
import csvParse from 'csv-parse/lib/sync';

/**
 * Analiza un archivo JSON o CSV y devuelve un array de objetos PlayerStats.
 */
async function parseFile(filePath: string): Promise<PlayerStats[]> {
  const ext = path.extname(filePath).toLowerCase();
  const content = await fs.readFile(filePath, 'utf8');
  if (ext === '.json') {
    const data = JSON.parse(content);
    if (!Array.isArray(data)) throw new Error('El JSON debe contener un array');
    return data.map((obj: any) => unifyColumnNames(obj));
  } else if (ext === '.csv') {
    const records = csvParse(content, {
      columns: true,
      skip_empty_lines: true
    });
    return (records as any[]).map((row) => unifyColumnNames(row));
  }
  throw new Error('Formato de archivo no soportado (solo JSON o CSV)');
}

/**
 * Provider que carga datos de un fichero local. Se instancia con la ruta
 * del fichero y expone los mismos métodos que un provider estándar.
 */
export class LocalFileProvider implements DataProvider {
  private players: PlayerStats[] = [];
  private loaded = false;

  constructor(private filePath: string) {}

  private async ensureLoaded(): Promise<void> {
    if (!this.loaded) {
      this.players = await parseFile(this.filePath);
      this.loaded = true;
    }
  }

  private applyFilters(players: PlayerStats[], filters?: SearchFilters): PlayerStats[] {
    return players.filter((player) => {
      if (!filters) return true;
      if (filters.season && player.season !== filters.season) return false;
      if (filters.competition && player.competition !== filters.competition) return false;
      if (filters.position && player.position !== filters.position) return false;
      if (filters.minMinutes && (player.minutes ?? 0) < filters.minMinutes) return false;
      return true;
    });
  }

  async getPlayers(filters?: SearchFilters): Promise<PlayerStats[]> {
    await this.ensureLoaded();
    return this.applyFilters(this.players, filters);
  }

  async searchPlayers(query: string, filters?: SearchFilters): Promise<PlayerInfo[]> {
    await this.ensureLoaded();
    const q = query.toLowerCase();
    return this.applyFilters(this.players, filters)
      .filter((p) => p.player_name.toLowerCase().includes(q))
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
    return this.applyFilters(this.players, filters).filter((p) => playerIds.includes(p.player_id));
  }
}

// Helper para crear provider a partir de ruta
export function createLocalProvider(filePath: string): LocalFileProvider {
  return new LocalFileProvider(filePath);
}