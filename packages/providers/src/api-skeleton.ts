import { DataProvider, SearchFilters } from './index';
import { PlayerStats, PlayerInfo } from '@playercompare/core';

/**
 * Esqueleto para un provider basado en API. Sustituye las implementaciones
 * internas por las llamadas necesarias a tu servicio. Utiliza variables de
 * entorno definidas en `.env` (ver `.env.example`) para almacenar la API key
 * y otros parámetros de configuración. No incluyas ninguna clave en el código.
 */
export class ApiProviderSkeleton implements DataProvider {
  constructor(private baseUrl: string, private apiKey: string) {}

  /**
   * Realiza una petición HTTP con autenticación. Sustituye este método por tu
   * librería HTTP favorita o ajusta los encabezados según tu API.
   */
  private async request(endpoint: string, params: Record<string, any> = {}): Promise<any> {
    // Ejemplo básico utilizando fetch. Puedes reemplazarlo por axios u otra librería.
    const url = new URL(endpoint, this.baseUrl);
    Object.entries(params).forEach(([k, v]) => {
      if (v != null) url.searchParams.append(k, String(v));
    });
    const res = await fetch(url.toString(), {
      headers: {
        'X-API-KEY': this.apiKey
      }
    });
    if (!res.ok) {
      throw new Error(`Error de API: ${res.status} ${res.statusText}`);
    }
    return res.json();
  }

  async getPlayers(filters?: SearchFilters): Promise<PlayerStats[]> {
    // Implementa una llamada que devuelva todos los jugadores con filtros aplicados
    throw new Error('getPlayers no está implementado en ApiProviderSkeleton');
  }

  async searchPlayers(query: string, filters?: SearchFilters): Promise<PlayerInfo[]> {
    // Implementa búsqueda de jugadores según nombre
    throw new Error('searchPlayers no está implementado en ApiProviderSkeleton');
  }

  async getPlayerStats(playerIds: (number | string)[], filters?: SearchFilters): Promise<PlayerStats[]> {
    // Implementa obtención de estadísticas detalladas por IDs
    throw new Error('getPlayerStats no está implementado en ApiProviderSkeleton');
  }
}

// Helper para crear una instancia si se quiere externalizar la configuración
export function createApiProvider(baseUrl: string, apiKey: string): ApiProviderSkeleton {
  return new ApiProviderSkeleton(baseUrl, apiKey);
}