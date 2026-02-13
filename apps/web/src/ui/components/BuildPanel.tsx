'use client';

import type { BuildMode } from '@/game/GameManager';

interface BuildPanelProps {
  currentMode: BuildMode;
  onModeChange: (mode: BuildMode) => void;
  funds: number;
}

const MODES: { mode: BuildMode; label: string; key: string; cost?: number; icon: string }[] = [
  { mode: 'select', label: 'SELECT', key: '1', icon: '[ ]' },
  { mode: 'track', label: 'TRACK', key: '2', cost: 1000, icon: '---' },
  { mode: 'station', label: 'STATION', key: '3', cost: 15000, icon: '[O]' },
  { mode: 'line', label: 'LINE', key: '4', icon: '~L~' },
];

export function BuildPanel({ currentMode, onModeChange, funds }: BuildPanelProps) {
  return (
    <div style={{
      position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
      display: 'flex', gap: '3px', fontFamily: 'monospace',
      background: 'rgba(13,17,23,0.92)', padding: '8px 10px', borderRadius: '6px',
      border: '1px solid #243447', pointerEvents: 'auto',
      alignItems: 'stretch',
    }}>
      {MODES.map(({ mode, label, key, cost, icon }) => {
        const active = currentMode === mode;
        const cantAfford = cost !== undefined && funds < cost;
        return (
          <button
            key={mode}
            onClick={() => onModeChange(mode)}
            style={{
              background: active ? '#4ecdc4' : cantAfford ? '#1a1a1a' : '#1a2332',
              color: active ? '#0a0e17' : cantAfford ? '#3a3a3a' : '#e6edf3',
              border: `1px solid ${active ? '#4ecdc4' : '#243447'}`,
              padding: '8px 14px',
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              cursor: cantAfford ? 'not-allowed' : 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '3px',
              borderRadius: '4px',
              minWidth: '72px',
              opacity: cantAfford ? 0.5 : 1,
              transition: 'all 0.15s',
            }}
          >
            <span style={{
              fontSize: '0.95rem', letterSpacing: '1px',
              color: active ? '#0a0e17' : '#586e75',
            }}>
              {icon}
            </span>
            <span style={{ fontWeight: active ? 'bold' : 'normal' }}>
              {label}
            </span>
            <span style={{
              fontSize: '0.6rem',
              color: active ? '#0a0e17' : cantAfford ? '#ff3366' : '#586e75',
            }}>
              {cost !== undefined ? `$${cost.toLocaleString()}` : key === '1' ? 'ESC' : 'MANAGE'}
            </span>
          </button>
        );
      })}

      {/* Separator + Funds */}
      <div style={{
        marginLeft: '8px', paddingLeft: '10px',
        borderLeft: '1px solid #243447',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'flex-end',
        minWidth: '80px',
      }}>
        <span style={{ color: '#586e75', fontSize: '0.6rem' }}>FUNDS</span>
        <span style={{
          color: '#ffe66d', fontSize: '1rem', fontWeight: 'bold',
        }}>
          ${funds.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
