'use client';

import type { SimulationState } from '@metro/sim';

interface LineManagerProps {
  state: SimulationState;
  onCreateLine: (stationIds: string[], name: string, color: string) => void;
  onAddTrain: (lineId: string) => void;
  onRemoveTrain: (lineId: string) => void;
}

const LINE_COLORS = ['#4ecdc4', '#ff6b6b', '#ffe66d', '#a78bfa', '#f472b6', '#34d399'];

export function LineManager({ state, onCreateLine, onAddTrain, onRemoveTrain }: LineManagerProps) {
  const lines = Object.values(state.lines);
  const stations = Object.values(state.stations);
  const hasEnoughStations = stations.length >= 2;

  return (
    <div style={{
      position: 'absolute', right: 8, top: 50,
      width: '220px', maxHeight: '60vh', overflow: 'auto',
      background: 'rgba(13,17,23,0.92)', border: '1px solid #243447',
      borderRadius: '4px', padding: '10px', fontFamily: 'monospace',
      fontSize: '0.8rem', pointerEvents: 'auto',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '8px', paddingBottom: '6px', borderBottom: '1px solid #1a2332',
      }}>
        <span style={{ color: '#4ecdc4', fontWeight: 'bold', fontSize: '0.75rem' }}>LINES</span>
        <span style={{ color: '#586e75', fontSize: '0.7rem' }}>
          {stations.length} stations
        </span>
      </div>

      {/* No lines yet */}
      {lines.length === 0 && (
        <div style={{
          color: '#586e75', fontSize: '0.75rem', textAlign: 'center',
          padding: '12px 0',
        }}>
          {hasEnoughStations
            ? 'Create a line to start transporting passengers'
            : 'Build at least 2 stations first'
          }
        </div>
      )}

      {/* Line list */}
      {lines.map((line) => (
        <div key={line.id} style={{
          borderBottom: '1px solid #1a2332', paddingBottom: '8px', marginBottom: '8px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{
                width: '10px', height: '10px', borderRadius: '2px',
                background: line.color,
              }} />
              <span style={{ color: '#e6edf3' }}>{line.name}</span>
            </div>
            <span style={{ color: '#586e75', fontSize: '0.7rem' }}>
              {line.stationIds.length} stn
            </span>
          </div>

          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginTop: '6px',
          }}>
            <span style={{
              color: line.trainCount > 0 ? '#ffe66d' : '#586e75',
              fontSize: '0.75rem',
            }}>
              {line.trainCount > 0 ? `${line.trainCount} train${line.trainCount > 1 ? 's' : ''}` : 'No trains'}
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                onClick={() => onAddTrain(line.id)}
                style={{
                  ...smallBtn,
                  color: '#4ecdc4', border: '1px solid #4ecdc4',
                }}
                title={`Add train ($${(25000).toLocaleString()})`}
              >
                + Train
              </button>
              <button
                onClick={() => onRemoveTrain(line.id)}
                style={{
                  ...smallBtn,
                  opacity: line.trainCount > 0 ? 1 : 0.3,
                }}
                disabled={line.trainCount <= 0}
              >
                -
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Create line button */}
      {hasEnoughStations && (
        <button
          onClick={() => {
            const sIds = stations.slice(0, 2).map((s) => s.id);
            const colorIdx = lines.length % LINE_COLORS.length;
            onCreateLine(sIds, `Line ${lines.length + 1}`, LINE_COLORS[colorIdx]);
          }}
          style={{
            background: '#1a2332', color: '#4ecdc4',
            border: '1px dashed #4ecdc4',
            padding: '8px', fontFamily: 'monospace', fontSize: '0.8rem',
            cursor: 'pointer', width: '100%', borderRadius: '4px',
            transition: 'background 0.15s',
          }}
        >
          + NEW LINE
        </button>
      )}

      {/* Train cost hint */}
      {lines.length > 0 && (
        <div style={{
          color: '#586e75', fontSize: '0.65rem', textAlign: 'center',
          marginTop: '8px',
        }}>
          Train: $25,000 | Maintenance: $2,000/turn
        </div>
      )}
    </div>
  );
}

const smallBtn: React.CSSProperties = {
  background: '#1a2332', color: '#586e75', border: '1px solid #243447',
  padding: '3px 8px', fontFamily: 'monospace', fontSize: '0.7rem',
  cursor: 'pointer', borderRadius: '2px',
};
