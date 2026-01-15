import path from 'path';
import { createLocalProvider } from '../src/local-import';

describe('LocalFileProvider', () => {
  it('loads players from local JSON and filters by minutes', async () => {
    const filePath = path.join(process.cwd(), 'data', 'sample', 'players.json');
    const provider = createLocalProvider(filePath);
    const players = await provider.getPlayers({ minMinutes: 2500 });
    // En el dataset de ejemplo hay tres jugadores con >=2500 minutos: Bruno Creator (2500), Carlos Defender (3000) y Eva Midfielder (2700).
    expect(players.length).toBe(3);
    const names = players.map((p) => p.player_name);
    expect(names).toContain('Bruno Creator');
    expect(names).toContain('Carlos Defender');
    expect(names).toContain('Eva Midfielder');
  });
});