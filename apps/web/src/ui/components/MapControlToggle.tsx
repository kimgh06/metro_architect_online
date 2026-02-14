'use client';

interface MapControlToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

export function MapControlToggle({ enabled, onChange }: MapControlToggleProps) {
  return (
    <div style={{
      position: 'absolute', bottom: 36, right: 8,
      display: 'flex', gap: '2px', fontFamily: 'monospace',
      background: 'rgba(13,17,23,0.9)', padding: '4px 6px', borderRadius: '4px',
      border: '1px solid #243447', fontSize: '0.75rem', pointerEvents: 'auto',
    }}>
      <span style={{ color: '#586e75', padding: '4px', marginRight: '4px' }}>MAP</span>
      <button
        onClick={() => onChange(false)}
        style={{
          background: !enabled ? '#243447' : 'transparent',
          color: !enabled ? '#4ecdc4' : '#586e75',
          border: 'none', padding: '4px 8px',
          fontFamily: 'monospace', fontSize: '0.75rem',
          cursor: 'pointer',
        }}
      >
        BUILD
      </button>
      <button
        onClick={() => onChange(true)}
        style={{
          background: enabled ? '#243447' : 'transparent',
          color: enabled ? '#4ecdc4' : '#586e75',
          border: 'none', padding: '4px 8px',
          fontFamily: 'monospace', fontSize: '0.75rem',
          cursor: 'pointer',
        }}
      >
        PAN
      </button>
    </div>
  );
}
