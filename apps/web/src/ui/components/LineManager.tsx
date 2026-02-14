'use client';

import { useState } from 'react';
import type { SimulationState, TrainTier } from '@metro/sim';

interface LineManagerProps {
  state: SimulationState;
  onCreateLine: (stationIds: string[], name: string, color: string) => void;
  onAddTrain: (lineId: string, tier: TrainTier) => void;
  onRemoveTrain: (lineId: string) => void;
}

const LINE_COLORS = ['#4ecdc4', '#ff6b6b', '#ffe66d', '#a78bfa', '#f472b6', '#34d399'];

const TIER_CONFIG = {
  local: { label: 'Local', cost: 25000, capacity: 120, speed: 60, color: '#ffe66d' },
  express: { label: 'Express', cost: 45000, capacity: 80, speed: 120, color: '#ff6b6b' },
  bullet: { label: 'Bullet', cost: 80000, capacity: 60, speed: 200, color: '#a78bfa' },
};

export function LineManager({ state, onCreateLine, onAddTrain, onRemoveTrain }: LineManagerProps) {
  const lines = Object.values(state.lines);
  const stations = Object.values(state.stations);
  const trains = Object.values(state.trains);
  const hasEnoughStations = stations.length >= 2;
  const [selectedLineForTrain, setSelectedLineForTrain] = useState<string | null>(null);

  const handleAddTrain = (lineId: string, tier: TrainTier) => {
    onAddTrain(lineId, tier);
    setSelectedLineForTrain(null);
  };

  const canAffordTier = (tier: TrainTier) => {
    return state.economy.funds >= TIER_CONFIG[tier].cost;
  };

  return (
    <div style={{
      position: 'absolute', right: 8, top: 50,
      width: '240px', maxHeight: '70vh', overflow: 'auto',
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
      {lines.map((line) => {
        const lineTrains = trains.filter((t) => t.lineId === line.id);
        const isShowingTierSelector = selectedLineForTrain === line.id;

        return (
          <div key={line.id} style={{
            borderBottom: '1px solid #1a2332', paddingBottom: '10px', marginBottom: '10px',
          }}>
            {/* Line header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  width: '10px', height: '10px', borderRadius: '2px',
                  background: line.color,
                }} />
                <span style={{ color: '#e6edf3', fontWeight: 'bold' }}>{line.name}</span>
              </div>
              <span style={{ color: '#586e75', fontSize: '0.7rem' }}>
                {line.stationIds.length} stn
              </span>
            </div>

            {/* Line trains */}
            {lineTrains.length > 0 && (
              <div style={{ marginBottom: '6px', fontSize: '0.7rem' }}>
                {lineTrains.map((train, idx) => {
                  const tier = train.tier || 'local';
                  const tierLabel = TIER_CONFIG[tier].label;
                  const tierColor = TIER_CONFIG[tier].color;
                  return (
                    <div key={train.id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '2px 4px', marginBottom: '2px',
                      background: 'rgba(26,35,50,0.5)', borderRadius: '2px',
                    }}>
                      <span style={{ color: tierColor }}>● {tierLabel} #{idx + 1}</span>
                      <span style={{ color: '#586e75' }}>
                        {train.passengers}/{train.capacity}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Revenue display */}
            {line.turnRevenue > 0 && (
              <div style={{
                fontSize: '0.7rem', color: '#4ecdc4',
                marginBottom: '6px', paddingLeft: '4px',
              }}>
                Revenue: ${(line.turnRevenue / 1000).toFixed(1)}k
              </div>
            )}

            {/* Train controls */}
            <div style={{ display: 'flex', gap: '4px', justifyContent: 'space-between' }}>
              <button
                onClick={() => setSelectedLineForTrain(selectedLineForTrain === line.id ? null : line.id)}
                style={{
                  ...smallBtn,
                  color: '#4ecdc4', border: '1px solid #4ecdc4',
                  flex: 1,
                }}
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

            {/* Tier selector (expanded when + Train clicked) */}
            {isShowingTierSelector && (
              <div style={{
                marginTop: '6px', padding: '6px',
                background: 'rgba(26,35,50,0.8)', borderRadius: '4px',
                border: '1px solid #4ecdc4',
              }}>
                <div style={{ fontSize: '0.65rem', color: '#4ecdc4', marginBottom: '4px' }}>
                  Select Train Tier:
                </div>
                {(['local', 'express', 'bullet'] as TrainTier[]).map((tier) => {
                  const config = TIER_CONFIG[tier];
                  const canAfford = canAffordTier(tier);
                  return (
                    <button
                      key={tier}
                      onClick={() => canAfford && handleAddTrain(line.id, tier)}
                      disabled={!canAfford}
                      style={{
                        ...tierBtn,
                        opacity: canAfford ? 1 : 0.4,
                        cursor: canAfford ? 'pointer' : 'not-allowed',
                        borderColor: config.color,
                      }}
                      title={`Speed: ${config.speed} | Cap: ${config.capacity}`}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <span style={{ color: config.color }}>{config.label}</span>
                        <span style={{ color: canAfford ? '#e6edf3' : '#ff3366' }}>
                          ${(config.cost / 1000).toFixed(0)}k
                        </span>
                      </div>
                      <div style={{ fontSize: '0.6rem', color: '#586e75', marginTop: '2px' }}>
                        {config.speed}spd • {config.capacity}cap
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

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
    </div>
  );
}

const smallBtn: React.CSSProperties = {
  background: '#1a2332', color: '#586e75', border: '1px solid #243447',
  padding: '3px 8px', fontFamily: 'monospace', fontSize: '0.7rem',
  cursor: 'pointer', borderRadius: '2px',
};

const tierBtn: React.CSSProperties = {
  background: '#0d1117', border: '1px solid',
  padding: '6px 8px', fontFamily: 'monospace', fontSize: '0.7rem',
  cursor: 'pointer', borderRadius: '2px', width: '100%',
  marginBottom: '4px', textAlign: 'left',
  transition: 'background 0.15s',
};
