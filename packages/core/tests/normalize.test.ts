import { normalizePer90, computePercentiles, METRICS } from '../src/normalize';
import { PlayerStats } from '../src/types';

const sample: PlayerStats[] = [
  { player_id: 1, player_name: 'A', minutes: 90, goals: 2, passes_completed: 50 },
  { player_id: 2, player_name: 'B', minutes: 180, goals: 1, passes_completed: 90 },
  { player_id: 3, player_name: 'C', minutes: 900, goals: 6, passes_completed: 600 },
];

describe('normalizePer90', () => {
  it('computes per90 values correctly', () => {
    const normalized = normalizePer90(sample);
    // Player A: 2 goals in 90 minutes -> 2 per90
    expect((normalized[0] as any).goals).toBeCloseTo(2);
    // Player B: 1 goal in 180 minutes -> 0.5 per90
    expect((normalized[1] as any).goals).toBeCloseTo(0.5);
    // Passes completed per90 for player C: 600 * 90 / 900 = 60
    expect((normalized[2] as any).passes_completed).toBeCloseTo(60);
  });
});

describe('computePercentiles', () => {
  it('assigns percentiles between 0 and 100', () => {
    const percentileData = computePercentiles(sample);
    percentileData.forEach((p) => {
      METRICS.forEach((metric) => {
        const key = `${metric.id}_percentile` as keyof PlayerStats;
        const value = (p as any)[key];
        if (value != null) {
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(100);
        }
      });
    });
  });
});