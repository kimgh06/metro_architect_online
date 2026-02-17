'use client';

import { useState, useEffect } from 'react';
import type { AudioManager } from '@/game/audio/AudioManager';

interface AudioControlsProps {
  audioManager: AudioManager | null;
}

export function AudioControls({ audioManager }: AudioControlsProps) {
  const [muted, setMuted] = useState(false);
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    if (audioManager) {
      setMuted(audioManager.isMuted());
    }
  }, [audioManager]);

  const handleToggleMute = () => {
    if (!audioManager) return;
    audioManager.toggleMute();
    setMuted(audioManager.isMuted());
  };

  const handleVolumeChange = (type: 'sfx' | 'music', value: number) => {
    if (!audioManager) return;
    if (type === 'sfx') {
      audioManager.setSFXVolume(value);
    } else {
      audioManager.setMusicVolume(value);
    }
  };

  if (!audioManager) return null;

  return (
    <div style={{
      position: 'absolute',
      top: 8,
      right: 8,
      fontFamily: 'monospace',
      pointerEvents: 'auto',
      zIndex: 50,
    }}>
      {/* Mute/Unmute button */}
      <button
        onClick={handleToggleMute}
        onMouseEnter={() => setShowControls(true)}
        style={{
          background: 'rgba(13,17,23,0.92)',
          border: `1px solid ${muted ? '#ff6b6b' : '#4ecdc4'}`,
          borderRadius: '4px',
          padding: '8px 12px',
          color: muted ? '#ff6b6b' : '#4ecdc4',
          cursor: 'pointer',
          fontSize: '0.85rem',
        }}
      >
        {muted ? '🔇 MUTED' : '🔊 SOUND'}
      </button>

      {/* Detailed controls (hover to show) */}
      {showControls && (
        <div
          onMouseLeave={() => setShowControls(false)}
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: '4px',
            background: 'rgba(13,17,23,0.95)',
            border: '1px solid #243447',
            borderRadius: '4px',
            padding: '12px',
            minWidth: '180px',
          }}
        >
          <div style={{ marginBottom: '12px' }}>
            <div style={{
              color: '#586e75',
              fontSize: '0.7rem',
              marginBottom: '6px',
              letterSpacing: '0.5px',
            }}>
              SFX VOLUME
            </div>
            <input
              type="range"
              min="0"
              max="100"
              defaultValue="50"
              onChange={(e) => handleVolumeChange('sfx', parseInt(e.target.value) / 100)}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <div style={{
              color: '#586e75',
              fontSize: '0.7rem',
              marginBottom: '6px',
              letterSpacing: '0.5px',
            }}>
              MUSIC VOLUME
            </div>
            <input
              type="range"
              min="0"
              max="100"
              defaultValue="30"
              onChange={(e) => handleVolumeChange('music', parseInt(e.target.value) / 100)}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{
            marginTop: '12px',
            paddingTop: '8px',
            borderTop: '1px solid #243447',
            fontSize: '0.65rem',
            color: '#586e75',
            textAlign: 'center',
          }}>
            Hover to show • Click 🔊 to mute
          </div>
        </div>
      )}
    </div>
  );
}
