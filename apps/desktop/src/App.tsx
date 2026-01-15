import React, { useEffect, useMemo, useState } from 'react';
import { PlayerStats, PlayerInfo } from '@playercompare/core';
import { METRICS, getCategories } from '@playercompare/core';
import { normalizePer90, computePercentiles } from '@playercompare/core';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';

interface DisplayPlayer extends PlayerStats {
  [key: string]: any;
}

type Mode = 'total' | 'per90' | 'percentile';

const App: React.FC = () => {
  const [players, setPlayers] = useState<PlayerStats[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<PlayerStats[]>([]);
  const [mode, setMode] = useState<Mode>('total');

  // Cargar dataset de ejemplo desde public
  useEffect(() => {
    fetch('players.json')
      .then((res) => res.json())
      .then((data: PlayerStats[]) => setPlayers(data))
      .catch((err) => console.error('Error loading players', err));
  }, []);

  // Filtrar jugadores según query
  const filtered: PlayerStats[] = useMemo(() => {
    if (!query) return [];
    return players.filter((p) => p.player_name.toLowerCase().includes(query.toLowerCase()));
  }, [players, query]);

  // Añadir jugador seleccionado
  const addPlayer = (player: PlayerStats) => {
    if (selected.find((p) => p.player_id === player.player_id)) return;
    if (selected.length >= 4) return;
    setSelected([...selected, player]);
    setQuery('');
  };

  // Eliminar jugador seleccionado
  const removePlayer = (id: number | string) => {
    setSelected(selected.filter((p) => p.player_id !== id));
  };

  // Preparar datos según modo
  const displayPlayers: DisplayPlayer[] = useMemo(() => {
    let data: DisplayPlayer[] = selected.map((p) => ({ ...p }));
    if (mode === 'per90') {
      data = normalizePer90(data);
    } else if (mode === 'percentile') {
      // Percentiles sobre dataset completo
      const per90 = normalizePer90(selected);
      data = computePercentiles(per90);
    }
    return data;
  }, [selected, mode]);

  // Datos para radar chart: agregamos valores medios por categoría
  const radarData = useMemo(() => {
    const categories = getCategories();
    return categories.map((cat) => {
      const obj: any = { category: cat };
      displayPlayers.forEach((player) => {
        const metrics = METRICS.filter((m) => m.category === cat);
        let sum = 0;
        let count = 0;
        metrics.forEach((m) => {
          const val = (player as any)[
            mode === 'percentile' ? `${m.id}_percentile` : m.id
          ];
          if (typeof val === 'number') {
            sum += val;
            count += 1;
          }
        });
        obj[player.player_name] = count > 0 ? sum / count : 0;
      });
      return obj;
    });
  }, [displayPlayers, mode]);

  // Bar chart: mostrar una métrica seleccionada (ejemplo: goles)
  const [barMetric, setBarMetric] = useState('goals');
  const barData = useMemo(() => {
    return displayPlayers.map((player) => {
      const key = mode === 'percentile' ? `${barMetric}_percentile` : barMetric;
      return {
        name: player.player_name,
        value: (player as any)[key] ?? 0
      };
    });
  }, [displayPlayers, barMetric, mode]);

  const exportCSV = () => {
    const headers = ['Jugador', ...METRICS.map((m) => m.label)];
    const rows = displayPlayers.map((p) => {
      const values = METRICS.map((m) => {
        const key = mode === 'percentile' ? `${m.id}_percentile` : m.id;
        const val = (p as any)[key];
        return val != null ? val.toString() : '';
      });
      return [p.player_name, ...values];
    });
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    saveAs(blob, 'comparison.csv');
  };

  const exportPNG = async () => {
    const element = document.getElementById('comparison');
    if (!element) return;
    const canvas = await html2canvas(element);
    canvas.toBlob((blob) => {
      if (blob) saveAs(blob, 'comparison.png');
    });
  };

  return (
    <div className="container">
      <header>
        <h1>PlayerCompare</h1>
      </header>

      {/* Búsqueda */}
      <div>
        <input
          type="text"
          placeholder="Buscar jugador..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <div className="player-list">
            {filtered.map((player) => (
              <div
                key={player.player_id}
                className="player-item"
                onClick={() => addPlayer(player)}
              >
                {player.player_name} – {player.team}
              </div>
            ))}
            {filtered.length === 0 && <div className="player-item">Sin resultados</div>}
          </div>
        )}
      </div>

      {/* Jugadores seleccionados */}
      <div className="selected-list">
        {selected.map((player) => (
          <div className="card" key={player.player_id}>
            <strong>{player.player_name}</strong>
            <p>Equipo: {player.team}</p>
            <p>Posición: {player.position}</p>
            <p>Minutos: {player.minutes}</p>
            <button onClick={() => removePlayer(player.player_id)}>Eliminar</button>
          </div>
        ))}
      </div>

      {/* Toggles */}
      {selected.length > 0 && (
        <>
          <div className="toggle-group">
            {(['total', 'per90', 'percentile'] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={mode === m ? 'active' : ''}
              >
                {m === 'total' ? 'Total' : m === 'per90' ? 'Por 90' : 'Percentil'}
              </button>
            ))}
          </div>

          {/* Selector de métrica para bar chart */}
          <div className="toggle-group">
            <label htmlFor="metric-select">Métrica de barras:</label>
            <select
              id="metric-select"
              value={barMetric}
              onChange={(e) => setBarMetric(e.target.value)}
            >
              {METRICS.map((m) => (
                <option key={m.id} value={m.id as string}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div id="comparison">
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Métrica</th>
                    {displayPlayers.map((p) => (
                      <th key={p.player_id}>{p.player_name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {METRICS.map((metric) => (
                    <tr key={metric.id as string}>
                      <td>{metric.label}</td>
                      {displayPlayers.map((player) => {
                        const key =
                          mode === 'percentile' ? `${metric.id}_percentile` : metric.id;
                        const val = (player as any)[key];
                        return <td key={player.player_id}>{val != null ? val.toFixed(2) : '-'}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Radar Chart */}
            <div className="chart-container">
              <RadarChart outerRadius={90} width={450} height={300} data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="category" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                {displayPlayers.map((player, idx) => (
                  <Radar
                    key={player.player_id}
                    name={player.player_name}
                    dataKey={player.player_name}
                    stroke={['#8884d8', '#82ca9d', '#ffc658', '#ff7300'][idx % 4]}
                    fill={['#8884d8', '#82ca9d', '#ffc658', '#ff7300'][idx % 4]}
                    fillOpacity={0.4}
                  />
                ))}
                <Legend />
              </RadarChart>
            </div>

            {/* Bar Chart */}
            <div className="chart-container">
              <BarChart width={450} height={300} data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" name={METRICS.find((m) => m.id === barMetric)?.label} fill="#8884d8" />
              </BarChart>
            </div>
          </div>

          <div className="toggle-group">
            <button onClick={exportCSV}>Exportar CSV</button>
            <button onClick={exportPNG}>Exportar PNG</button>
          </div>
        </>
      )}
    </div>
  );
};

export default App;