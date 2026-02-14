'use client';

import type { SimulationState } from '@metro/sim';

interface StationTooltipProps {
  stationId: string;
  state: SimulationState;
  mouseX: number;
  mouseY: number;
}

export function StationTooltip({ stationId, state, mouseX, mouseY }: StationTooltipProps) {
  const station = state.stations[stationId];
  if (!station) return null;

  // Find lines that use this station
  const connectedLines = Object.values(state.lines).filter(
    (line) => line.stationIds.includes(stationId)
  );

  const occupancyRatio = station.capacity > 0 ? station.waitingPassengers / station.capacity : 0;
  const isCrowded = occupancyRatio > 0.7;

  return (
    <div style={{
      position: 'absolute',
      top: mouseY + 10,
      left: mouseX + 10,
      background: 'rgba(13,17,23,0.95)',
      border: `2px solid ${isCrowded ? '#ff6b6b' : '#4ecdc4'}`,
      borderRadius: '6px',
      padding: '12px',
      fontFamily: 'monospace',
      pointerEvents: 'none',
      minWidth: '200px',
      zIndex: 1000,
    }}>
      {/* Station Name */}
      <div style={{
        color: '#4ecdc4',
        fontSize: '0.9rem',
        fontWeight: 'bold',
        marginBottom: '8px',
        paddingBottom: '6px',
        borderBottom: '1px solid #243447',
      }}>
        {station.name}
      </div>

      {/* Waiting Passengers */}
      <div style={{ marginBottom: '6px' }}>
        <div style={{ color: '#586e75', fontSize: '0.65rem', marginBottom: '2px' }}>
          WAITING PASSENGERS
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <span style={{
            color: isCrowded ? '#ff6b6b' : '#e6edf3',
            fontSize: '0.85rem',
            fontWeight: 'bold',
          }}>
            {station.waitingPassengers} / {station.capacity}
          </span>
          {isCrowded && (
            <span style={{
              color: '#ff6b6b',
              fontSize: '0.65rem',
              background: 'rgba(255,107,107,0.1)',
              padding: '2px 6px',
              borderRadius: '3px',
            }}>
              CROWDED
            </span>
          )}
        </div>
      </div>

      {/* Occupancy Bar */}
      <div style={{
        height: '4px',
        background: '#1a2332',
        borderRadius: '2px',
        overflow: 'hidden',
        marginBottom: '8px',
      }}>
        <div style={{
          width: `${Math.min(100, occupancyRatio * 100)}%`,
          height: '100%',
          background: isCrowded ? '#ff6b6b' : '#4ecdc4',
          transition: 'width 0.2s',
        }} />
      </div>

      {/* Connected Lines */}
      {connectedLines.length > 0 && (
        <div>
          <div style={{ color: '#586e75', fontSize: '0.65rem', marginBottom: '4px' }}>
            CONNECTED LINES ({connectedLines.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {connectedLines.map((line) => (
              <div
                key={line.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '2px',
                    background: line.color,
                  }}
                />
                <span style={{ color: '#e6edf3', fontSize: '0.7rem' }}>
                  {line.name}
                </span>
                <span style={{ color: '#586e75', fontSize: '0.65rem', marginLeft: 'auto' }}>
                  {line.trainCount} train{line.trainCount !== 1 ? 's' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {connectedLines.length === 0 && (
        <div style={{
          color: '#586e75',
          fontSize: '0.7rem',
          fontStyle: 'italic',
          textAlign: 'center',
          padding: '4px 0',
        }}>
          No lines connected
        </div>
      )}
    </div>
  );
}
