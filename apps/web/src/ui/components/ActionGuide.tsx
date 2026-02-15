'use client';

import type { SimulationState } from '@metro/sim';
import type { BuildMode } from '@/game/GameManager';

interface ActionGuideProps {
  state: SimulationState;
  buildMode: BuildMode;
  trackStarted: boolean;
}

interface GuideStep {
  label: string;
  hint: string;
  highlight?: string; // which key/button to highlight
  done: boolean;
}

function getGamePhaseSteps(state: SimulationState): GuideStep[] {
  const stationCount = Object.keys(state.stations).length;
  const trackCount = Object.keys(state.tracks).length;
  const lineCount = Object.keys(state.lines).length;
  const trainCount = Object.keys(state.trains).length;

  return [
    {
      label: '1. Build Stations',
      hint: 'Press [3] and click on the grid',
      highlight: '3',
      done: stationCount >= 2,
    },
    {
      label: '2. Lay Tracks',
      hint: 'Press [2] and click two points',
      highlight: '2',
      done: trackCount > 0,
    },
    {
      label: '3. Create Line',
      hint: 'Click "+ NEW LINE" on the right panel',
      highlight: '4',
      done: lineCount > 0,
    },
    {
      label: '4. Add Trains',
      hint: 'Click "+Train" on your line',
      done: trainCount > 0,
    },
  ];
}

function getModeHint(buildMode: BuildMode, trackStarted: boolean): string | null {
  switch (buildMode) {
    case 'station':
      return 'Click on a grid cell to place a station ($15,000)';
    case 'track':
      return trackStarted
        ? 'Click the end point to complete the track'
        : 'Click the start point for the track';
    case 'line':
      return 'Use the right panel to manage lines';
    case 'move':
      return 'Drag to move, scroll to zoom. Press [ESC] or [1-4] to build';
  }
}

export function ActionGuide({ state, buildMode, trackStarted }: ActionGuideProps) {
  const steps = getGamePhaseSteps(state);
  const allDone = steps.every((s) => s.done);
  const currentStep = steps.find((s) => !s.done);
  const modeHint = getModeHint(buildMode, trackStarted);

  // Don't show guide after all steps are complete and we're in move mode
  if (allDone && !modeHint) return null;

  return (
    <div style={{
      position: 'absolute', bottom: 100, left: '50%', transform: 'translateX(-50%)',
      fontFamily: 'monospace', pointerEvents: 'none', textAlign: 'center',
      maxWidth: '500px',
    }}>
      {/* Mode hint - always show when in build mode */}
      {modeHint && (
        <div style={{
          background: 'rgba(13,17,23,0.92)', border: '1px solid #4ecdc4',
          borderRadius: '4px', padding: '8px 16px', marginBottom: '8px',
          color: '#4ecdc4', fontSize: '0.85rem',
          animation: 'fadeIn 0.2s ease-in',
        }}>
          {modeHint}
        </div>
      )}

      {/* Phase progress - show until all steps done */}
      {!allDone && !modeHint && currentStep && (
        <div style={{
          background: 'rgba(13,17,23,0.85)', border: '1px solid #243447',
          borderRadius: '4px', padding: '8px 14px',
        }}>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '6px' }}>
            {steps.map((step, i) => (
              <div key={i} style={{
                width: '8px', height: '8px', borderRadius: '50%',
                background: step.done ? '#4ecdc4' : step === currentStep ? '#ffe66d' : '#243447',
                border: `1px solid ${step.done ? '#4ecdc4' : step === currentStep ? '#ffe66d' : '#586e75'}`,
              }} />
            ))}
          </div>
          <div style={{ color: '#ffe66d', fontSize: '0.8rem', marginBottom: '2px' }}>
            {currentStep.label}
          </div>
          <div style={{ color: '#586e75', fontSize: '0.75rem' }}>
            {currentStep.hint}
          </div>
        </div>
      )}
    </div>
  );
}
