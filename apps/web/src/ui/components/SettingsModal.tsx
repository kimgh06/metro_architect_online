'use client';

import { useState, useEffect } from 'react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

interface VolumeSettings {
  ui: number;
  economy: number;
  alert: number;
}

const STORAGE_KEY = 'metro_volume_settings';

function loadVolumes(): VolumeSettings {
  if (typeof window === 'undefined') return { ui: 70, economy: 70, alert: 70 };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch { /* ignore */ }
  return { ui: 70, economy: 70, alert: 70 };
}

function saveVolumes(v: VolumeSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const [volumes, setVolumes] = useState<VolumeSettings>(loadVolumes);

  useEffect(() => {
    saveVolumes(volumes);
  }, [volumes]);

  if (!open) return null;

  const sliders: { key: keyof VolumeSettings; label: string }[] = [
    { key: 'ui', label: 'UI' },
    { key: 'economy', label: 'ECONOMY' },
    { key: 'alert', label: 'ALERT' },
  ];

  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(10,14,23,0.8)', zIndex: 90,
    }}>
      <div style={{
        background: '#0d1117', border: '1px solid #243447',
        padding: '1.5rem 2rem', borderRadius: '6px', fontFamily: 'monospace',
        minWidth: '280px',
      }}>
        <h3 style={{ color: '#4ecdc4', marginTop: 0 }}>SETTINGS</h3>

        {sliders.map(({ key, label }) => (
          <div key={key} style={{ marginBottom: '1rem' }}>
            <div style={{ color: '#586e75', fontSize: '0.8rem', marginBottom: '4px' }}>
              {label}: {volumes[key]}%
            </div>
            <input
              type="range" min={0} max={100} value={volumes[key]}
              onChange={(e) => setVolumes({ ...volumes, [key]: parseInt(e.target.value) })}
              style={{ width: '100%' }}
            />
          </div>
        ))}

        <button onClick={onClose} style={{
          background: '#1a2332', color: '#4ecdc4', border: '1px solid #4ecdc4',
          padding: '6px 16px', fontFamily: 'monospace', cursor: 'pointer', width: '100%',
        }}>
          CLOSE
        </button>
      </div>
    </div>
  );
}
