'use client';

import { useState } from 'react';
import type { SimulationState, TrainTier, Ruleset } from '@metro/sim';

interface LineManagerProps {
  state: SimulationState;
  ruleset: Ruleset;
  onCreateLine: (stationIds: string[], name: string, color: string) => void;
  onModifyLine: (lineId: string, stationIds: string[], name: string, color: string) => void;
  onEditLine: (lineId: string) => void;
  onDeleteLine: (lineId: string) => void;
  onAddTrain: (lineId: string, tier: TrainTier) => void;
  onRemoveTrain: (lineId: string) => void;
}

const LINE_COLORS = ['#4ecdc4', '#ff6b6b', '#ffe66d', '#a78bfa', '#f472b6', '#34d399'];

// Tier colors match the renderer theme
const TIER_COLORS: Record<TrainTier, string> = {
  local: '#ffe66d',
  express: '#ff6b6b',
  bullet: '#a78bfa',
};

const TIER_LABELS: Record<TrainTier, string> = {
  local: 'Local',
  express: 'Express',
  bullet: 'Bullet',
};

export function LineManager({ state, ruleset, onCreateLine, onModifyLine, onEditLine, onDeleteLine, onAddTrain, onRemoveTrain }: LineManagerProps) {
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
    const tierConfig = ruleset.train.tiers[tier];
    return tierConfig ? state.economy.funds >= tierConfig.cost : false;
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  onClick={() => onEditLine(line.id)}
                  style={{
                    ...smallBtn,
                    color: '#a78bfa',
                    border: '1px solid #a78bfa',
                    padding: '2px 6px',
                    fontSize: '0.65rem',
                  }}
                  title="Edit line"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDeleteLine(line.id)}
                  style={{
                    ...smallBtn,
                    color: line.trainCount > 0 ? '#586e75' : '#ff6b6b',
                    border: `1px solid ${line.trainCount > 0 ? '#586e75' : '#ff6b6b'}`,
                    padding: '2px 6px',
                    fontSize: '0.65rem',
                    opacity: line.trainCount > 0 ? 0.4 : 1,
                    cursor: line.trainCount > 0 ? 'not-allowed' : 'pointer',
                  }}
                  disabled={line.trainCount > 0}
                  title={line.trainCount > 0 ? `Remove ${line.trainCount} train(s) first` : 'Delete line'}
                >
                  Del
                </button>
                <span style={{ color: '#586e75', fontSize: '0.7rem' }}>
                  {line.stationIds.length} stn
                </span>
              </div>
            </div>

            {/* Line trains */}
            {lineTrains.length > 0 && (
              <div style={{ marginBottom: '6px', fontSize: '0.7rem' }}>
                {lineTrains.map((train, idx) => {
                  const tier = train.tier || 'local';
                  const tierConfig = ruleset.train.tiers[tier];
                  const tierLabel = TIER_LABELS[tier];
                  const tierColor = TIER_COLORS[tier];

                  return (
                    <div key={train.id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '2px 4px', marginBottom: '2px',
                      background: 'rgba(26,35,50,0.5)', borderRadius: '2px',
                    }}>
                      <span style={{ color: tierColor }}>● {tierLabel} #{idx + 1}</span>
                      <span style={{ color: '#586e75' }}>
                        {train.passengers}/{tierConfig ? tierConfig.capacity : train.capacity}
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
                  const config = ruleset.train.tiers[tier];
                  if (!config) return null;
                  const canAfford = canAffordTier(tier);
                  const tierColor = TIER_COLORS[tier];
                  const tierLabel = TIER_LABELS[tier];
                  return (
                    <button
                      key={tier}
                      onClick={() => canAfford && handleAddTrain(line.id, tier)}
                      disabled={!canAfford}
                      style={{
                        ...tierBtn,
                        opacity: canAfford ? 1 : 0.4,
                        cursor: canAfford ? 'pointer' : 'not-allowed',
                        borderColor: tierColor,
                      }}
                      title={`Speed: ${config.maxSpeed} | Cap: ${config.capacity}`}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <span style={{ color: tierColor }}>{tierLabel}</span>
                        <span style={{ color: canAfford ? '#e6edf3' : '#ff3366' }}>
                          ${(config.cost / 1000).toFixed(0)}k
                        </span>
                      </div>
                      <div style={{ fontSize: '0.6rem', color: '#586e75', marginTop: '2px' }}>
                        {config.maxSpeed}spd • {config.capacity}cap
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* Hint text */}
      {hasEnoughStations && lines.length === 0 && (
        <div style={{
          color: '#586e75', fontSize: '0.7rem', textAlign: 'center',
          padding: '8px', fontStyle: 'italic',
        }}>
          Press '4' or click LINE button to create a line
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

const tierBtn: React.CSSProperties = {
  background: '#0d1117', border: '1px solid',
  padding: '6px 8px', fontFamily: 'monospace', fontSize: '0.7rem',
  cursor: 'pointer', borderRadius: '2px', width: '100%',
  marginBottom: '4px', textAlign: 'left',
  transition: 'background 0.15s',
};
