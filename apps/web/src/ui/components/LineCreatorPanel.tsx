'use client';

import { useState } from 'react';
import type { SimulationState, Ruleset } from '@metro/sim';

interface LineCreatorPanelProps {
  state: SimulationState;
  ruleset: Ruleset;
  selectedStationIds: string[];
  onCreateLine: (stationIds: string[], name: string, color: string) => void;
  onModifyLine?: (lineId: string, stationIds: string[], name: string, color: string) => void;
  editingLineId?: string | null;
  onCancel: () => void;
}

const LINE_COLORS = ['#4ecdc4', '#ff6b6b', '#ffe66d', '#a78bfa', '#f472b6', '#34d399'];

export function LineCreatorPanel({ state, ruleset, selectedStationIds, onCreateLine, onModifyLine, editingLineId, onCancel }: LineCreatorPanelProps) {
  const lines = Object.values(state.lines);
  const editingLine = editingLineId ? state.lines[editingLineId] : null;
  const isEditing = !!editingLine;

  const stations = selectedStationIds.map((id) => state.stations[id]).filter((s) => s !== undefined);

  const [lineName, setLineName] = useState(editingLine?.name || `Line ${lines.length + 1}`);
  const [selectedColor, setSelectedColor] = useState(editingLine?.color || LINE_COLORS[lines.length % LINE_COLORS.length]);

  const canCreate = stations.length >= 2;

  const handleSubmit = () => {
    if (canCreate) {
      if (isEditing && editingLineId && onModifyLine) {
        onModifyLine(editingLineId, selectedStationIds, lineName, selectedColor);
      } else {
        onCreateLine(selectedStationIds, lineName, selectedColor);
      }
    }
  };

  // Check if tracks exist between consecutive stations and calculate auto-build cost
  const missingTracks: Array<{ label: string; cost: number }> = [];
  let totalTrackCost = 0;

  for (let i = 0; i < stations.length - 1; i++) {
    const s1 = stations[i];
    const s2 = stations[i + 1];
    if (!s1 || !s2) continue;

    const hasTrack = Object.values(state.tracks).some(
      (t) =>
        (t.from.x === s1.pos.x && t.from.y === s1.pos.y && t.to.x === s2.pos.x && t.to.y === s2.pos.y) ||
        (t.from.x === s2.pos.x && t.from.y === s2.pos.y && t.to.x === s1.pos.x && t.to.y === s1.pos.y)
    );

    if (!hasTrack) {
      // Calculate track build cost
      const dx = s2.pos.x - s1.pos.x;
      const dy = s2.pos.y - s1.pos.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      const cost = Math.trunc((length * ruleset.economy.railBuildCostPerUnit) / 100);
      totalTrackCost += cost;
      missingTracks.push({ label: `${s1.name} ↔ ${s2.name}`, cost });
    }
  }

  const canAffordTracks = totalTrackCost === 0 || state.economy.funds >= totalTrackCost;

  return (
    <div style={{
      position: 'absolute', right: 8, top: 50,
      width: '280px', maxHeight: '80vh', overflow: 'auto',
      background: 'rgba(13,17,23,0.95)', border: '2px solid #4ecdc4',
      borderRadius: '6px', padding: '16px', fontFamily: 'monospace',
      pointerEvents: 'auto',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid #4ecdc4',
      }}>
        <span style={{ color: '#4ecdc4', fontWeight: 'bold', fontSize: '0.85rem' }}>
          {isEditing ? 'EDIT LINE' : 'NEW LINE'}
        </span>
        <button
          onClick={onCancel}
          style={{
            background: 'transparent', border: 'none',
            color: '#586e75', cursor: 'pointer',
            fontSize: '1.2rem', padding: '0 4px',
          }}
          title="Cancel (ESC)"
        >
          ×
        </button>
      </div>

      {/* Selected Stations */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#586e75', fontSize: '0.65rem', marginBottom: '4px' }}>
          STATIONS ({stations.length})
        </div>
        <div style={{
          background: '#1a2332', borderRadius: '4px', padding: '6px',
          maxHeight: '100px', overflow: 'auto',
        }}>
          {stations.length === 0 && (
            <div style={{ color: '#586e75', fontSize: '0.7rem', textAlign: 'center', padding: '4px' }}>
              Click stations on map
            </div>
          )}
          {stations.map((station, idx) => (
            <div key={station.id} style={{
              color: '#e6edf3', fontSize: '0.7rem',
              padding: '2px 0',
            }}>
              {idx + 1}. {station.name}
            </div>
          ))}
        </div>
      </div>

      {/* Auto-build Tracks Info */}
      {missingTracks.length > 0 && (
        <div style={{
          background: canAffordTracks ? '#1a2a1a' : '#2a1a1a',
          border: `1px solid ${canAffordTracks ? '#4ecdc4' : '#ff3366'}`,
          borderRadius: '4px', padding: '6px', marginBottom: '12px',
        }}>
          <div style={{
            color: canAffordTracks ? '#4ecdc4' : '#ff3366',
            fontSize: '0.65rem', fontWeight: 'bold', marginBottom: '2px'
          }}>
            {canAffordTracks ? '✓ AUTO-BUILD TRACKS' : '⚠ INSUFFICIENT FUNDS'}
          </div>
          {missingTracks.map((track, idx) => (
            <div key={idx} style={{
              color: canAffordTracks ? '#4ecdc4' : '#ff6b6b',
              fontSize: '0.6rem',
              display: 'flex',
              justifyContent: 'space-between',
            }}>
              <span>• {track.label}</span>
              <span>${track.cost.toLocaleString()}</span>
            </div>
          ))}
          <div style={{
            color: canAffordTracks ? '#4ecdc4' : '#ff3366',
            fontSize: '0.65rem',
            fontWeight: 'bold',
            marginTop: '4px',
            paddingTop: '4px',
            borderTop: '1px solid rgba(255,255,255,0.1)',
          }}>
            Total: ${totalTrackCost.toLocaleString()}
          </div>
        </div>
      )}

      {/* Line Name */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#586e75', fontSize: '0.65rem', marginBottom: '4px' }}>
          NAME
        </div>
        <input
          type="text"
          value={lineName}
          onChange={(e) => setLineName(e.target.value)}
          maxLength={20}
          style={{
            width: '100%', padding: '5px 6px', fontFamily: 'monospace',
            fontSize: '0.75rem', background: '#1a2332', color: '#e6edf3',
            border: '1px solid #243447', borderRadius: '3px',
            outline: 'none',
          }}
        />
      </div>

      {/* Color Selection */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#586e75', fontSize: '0.65rem', marginBottom: '4px' }}>
          COLOR
        </div>
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {LINE_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => setSelectedColor(color)}
              style={{
                width: '28px', height: '28px', borderRadius: '3px',
                background: color,
                border: selectedColor === color ? '2px solid #fff' : '1px solid #243447',
                cursor: 'pointer',
                transform: selectedColor === color ? 'scale(1.05)' : 'scale(1)',
                transition: 'transform 0.15s',
              }}
            />
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={!canCreate || !canAffordTracks}
        style={{
          width: '100%', padding: '8px', fontFamily: 'monospace', fontSize: '0.75rem',
          fontWeight: 'bold',
          background: canCreate && canAffordTracks ? '#4ecdc4' : '#1a2332',
          color: canCreate && canAffordTracks ? '#0a0e17' : '#586e75',
          border: 'none', borderRadius: '4px',
          cursor: canCreate && canAffordTracks ? 'pointer' : 'not-allowed',
          opacity: canCreate && canAffordTracks ? 1 : 0.5,
        }}
      >
        {isEditing
          ? 'SAVE CHANGES'
          : (missingTracks.length > 0 ? `CREATE + BUILD TRACKS ($${totalTrackCost.toLocaleString()})` : 'CREATE LINE')
        }
      </button>
    </div>
  );
}
