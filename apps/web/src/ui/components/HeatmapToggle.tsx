'use client';

import type { HeatmapMode } from '@/game/renderer/HeatmapRenderer';

interface HeatmapToggleProps {
  mode: HeatmapMode;
  onChange: (mode: HeatmapMode) => void;
}

export function HeatmapToggle({ mode, onChange }: HeatmapToggleProps) {
  const modes: { value: HeatmapMode; label: string }[] = [
    { value: 'off', label: 'OFF' },
    { value: 'demand', label: 'DEMAND' },
    { value: 'congestion', label: 'CONGEST' },
  ];

  return (
    <div style={{
      position: 'absolute', bottom: 70, right: 8,
      display: 'flex', gap: '2px', fontFamily: 'monospace',
      background: 'rgba(13,17,23,0.9)', padding: '4px 6px', borderRadius: '4px',
      border: '1px solid #243447', fontSize: '0.75rem', pointerEvents: 'auto',
    }}>
      <span style={{ color: '#586e75', padding: '4px', marginRight: '4px' }}>HEATMAP</span>
      {modes.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          style={{
            background: mode === value ? '#243447' : 'transparent',
            color: mode === value ? '#4ecdc4' : '#586e75',
            border: 'none', padding: '4px 8px',
            fontFamily: 'monospace', fontSize: '0.75rem',
            cursor: 'pointer',
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
