'use client';

import { useState, useEffect, useRef } from 'react';
import type { SimulationState } from '@metro/sim';

interface StationDetailPanelProps {
  stationId: string;
  state: SimulationState;
  onClose: () => void;
  onRename?: (stationId: string, newName: string) => void;
}

export function StationDetailPanel({ stationId, state, onClose, onRename }: StationDetailPanelProps) {
  const station = state.stations[stationId];
  const [editingName, setEditingName] = useState(station?.name || '');

  // Drag state
  const [position, setPosition] = useState({
    x: 8,
    y: Math.max(50, window.innerHeight / 2 - 250)
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  if (!station) return null;

  // Find lines that use this station
  const connectedLines = Object.values(state.lines).filter(
    (line) => line.stationIds.includes(stationId)
  );

  const occupancyRatio = station.capacity > 0 ? station.waitingPassengers / station.capacity : 0;
  const isCrowded = occupancyRatio > 0.7;

  const handleSave = () => {
    if (editingName.trim() && editingName !== station.name && onRename) {
      onRename(stationId, editingName.trim());
    }
    onClose();
  };

  // Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    // Don't start drag if clicking on interactive elements
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'BUTTON') {
      return;
    }

    setIsDragging(true);
    dragOffsetRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  // Effect to handle document-level mouse events during drag
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newX = e.clientX - dragOffsetRef.current.x;
      const newY = e.clientY - dragOffsetRef.current.y;

      // Constrain to viewport bounds (with some padding)
      const maxX = window.innerWidth - 280 - 8; // panel width + padding
      const maxY = window.innerHeight - 100; // leave some space at bottom

      setPosition({
        x: Math.max(8, Math.min(newX, maxX)),
        y: Math.max(8, Math.min(newY, maxY)),
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <>
      <style>{`
        .station-detail-panel::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      <div
        onMouseDown={handleMouseDown}
        className="station-detail-panel"
        style={{
          position: 'absolute',
          left: position.x,
          top: position.y,
          width: '280px',
          maxHeight: '80vh',
          overflow: 'auto',
          background: 'rgba(13,17,23,0.95)',
          border: `2px solid ${isCrowded ? '#ff6b6b' : '#4ecdc4'}`,
          borderRadius: '6px',
          padding: '16px',
          fontFamily: 'monospace',
          pointerEvents: 'auto',
          zIndex: 1000,
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: 'none',
          scrollbarWidth: 'none' as any, // Firefox
          msOverflowStyle: 'none' as any, // IE/Edge
        }}
      >
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px',
        paddingBottom: '8px',
        borderBottom: '1px solid #4ecdc4',
      }}>
        <span style={{ color: '#4ecdc4', fontWeight: 'bold', fontSize: '0.85rem' }}>
          STATION DETAILS
        </span>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#586e75',
            cursor: 'pointer',
            fontSize: '1.2rem',
            padding: '0 4px',
          }}
          title="Close (ESC)"
        >
          ×
        </button>
      </div>

      {/* Station Name Editor */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#586e75', fontSize: '0.65rem', marginBottom: '4px' }}>
          STATION NAME
        </div>
        <input
          type="text"
          value={editingName}
          onChange={(e) => setEditingName(e.target.value)}
          maxLength={30}
          style={{
            width: '100%',
            padding: '6px 8px',
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            background: '#1a2332',
            color: '#e6edf3',
            border: '1px solid #243447',
            borderRadius: '3px',
            outline: 'none',
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') onClose();
          }}
        />
      </div>

      {/* Waiting Passengers */}
      <div style={{ marginBottom: '8px' }}>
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
            fontSize: '0.9rem',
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
        height: '6px',
        background: '#1a2332',
        borderRadius: '3px',
        overflow: 'hidden',
        marginBottom: '12px',
      }}>
        <div style={{
          width: `${Math.min(100, occupancyRatio * 100)}%`,
          height: '100%',
          background: isCrowded ? '#ff6b6b' : '#4ecdc4',
          transition: 'width 0.2s',
        }} />
      </div>

      {/* Station Stats */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#586e75', fontSize: '0.65rem', marginBottom: '4px' }}>
          STATISTICS
        </div>
        <div style={{
          background: '#1a2332',
          borderRadius: '4px',
          padding: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.7rem',
          }}>
            <span style={{ color: '#586e75' }}>Position:</span>
            <span style={{ color: '#e6edf3' }}>({station.pos.x}, {station.pos.y})</span>
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.7rem',
          }}>
            <span style={{ color: '#586e75' }}>Capacity:</span>
            <span style={{ color: '#e6edf3' }}>{station.capacity}</span>
          </div>
        </div>
      </div>

      {/* Connected Lines */}
      {connectedLines.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ color: '#586e75', fontSize: '0.65rem', marginBottom: '4px' }}>
            CONNECTED LINES ({connectedLines.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {connectedLines.map((line) => (
              <div
                key={line.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#1a2332',
                  padding: '6px 8px',
                  borderRadius: '4px',
                }}
              >
                <div
                  style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '2px',
                    background: line.color,
                  }}
                />
                <span style={{ color: '#e6edf3', fontSize: '0.75rem', flex: 1 }}>
                  {line.name}
                </span>
                <span style={{ color: '#586e75', fontSize: '0.7rem' }}>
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
          padding: '8px',
          background: '#1a2332',
          borderRadius: '4px',
          marginBottom: '12px',
        }}>
          No lines connected
        </div>
      )}

      {/* Done Button */}
      <button
        onClick={handleSave}
        style={{
          width: '100%',
          padding: '8px',
          fontFamily: 'monospace',
          fontSize: '0.75rem',
          fontWeight: 'bold',
          background: '#4ecdc4',
          color: '#0a0e17',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        DONE
      </button>
    </div>
    </>
  );
}
