'use client';

import type { SimulationState, Ruleset } from '@metro/sim';

interface GameHudProps {
  state: SimulationState | null;
  ruleset: Ruleset;
  paused: boolean;
  onPause: () => void;
  onResume: () => void;
}

export function GameHud({ state, ruleset, paused, onPause, onResume }: GameHudProps) {
  if (!state) return null;

  const trust = state.trust;
  const trustPct = Math.trunc(trust / 10);
  const trustColor = trust >= 500 ? '#4ecdc4' : trust >= 300 ? '#f0a500' : '#ff3366';
  const turn = Math.trunc(state.tick / ruleset.ticksPerTurn) + 1; // Turn starts at 1
  const maxTurns = ruleset.maxTurns;
  const timePct = Math.trunc(((turn - 1) / maxTurns) * 100); // Progress based on 0-indexed
  const tickInTurn = state.tick % ruleset.ticksPerTurn;
  const turnProgressPct = Math.trunc((tickInTurn / ruleset.ticksPerTurn) * 100);
  const profit = state.economy.profit;
  const profitColor = profit >= 0 ? '#4ecdc4' : '#ff3366';
  const stationCount = Object.keys(state.stations).length;
  const trainCount = Object.keys(state.trains).length;
  const lineCount = Object.keys(state.lines).length;

  return (
    <div style={{
      position: 'absolute', top: 8, left: 8, right: 8,
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
      fontFamily: 'monospace', pointerEvents: 'none',
    }}>
      {/* Left: Game stats */}
      <div style={{
        background: 'rgba(13,17,23,0.92)', border: '1px solid #243447',
        borderRadius: '4px', padding: '10px 14px', pointerEvents: 'auto',
        minWidth: '180px',
      }}>
        {/* Funds */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ color: '#586e75', fontSize: '0.7rem' }}>FUNDS</span>
          <span style={{ color: '#ffe66d', fontSize: '0.9rem', fontWeight: 'bold' }}>
            ${state.economy.funds.toLocaleString()}
          </span>
        </div>

        {/* Profit */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ color: '#586e75', fontSize: '0.7rem' }}>PROFIT</span>
          <span style={{ color: profitColor, fontSize: '0.8rem' }}>
            {profit >= 0 ? '+' : ''}{profit.toLocaleString()}/turn
          </span>
        </div>

        {/* Trust bar */}
        <div style={{ marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
            <span style={{ color: '#586e75', fontSize: '0.7rem' }}>TRUST</span>
            <span style={{ color: trustColor, fontSize: '0.75rem' }}>{trustPct}%</span>
          </div>
          <div style={{
            width: '100%', height: '4px', background: '#1a2332', borderRadius: '2px',
          }}>
            <div style={{
              width: `${trustPct}%`, height: '100%', background: trustColor,
              borderRadius: '2px', transition: 'width 0.3s, background 0.3s',
            }} />
          </div>
        </div>

        {/* Time bar (total game progress) */}
        <div style={{ marginBottom: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
            <span style={{ color: '#586e75', fontSize: '0.7rem' }}>TURN</span>
            <span style={{ color: '#586e75', fontSize: '0.75rem' }}>{turn}/{maxTurns}</span>
          </div>
          <div style={{
            width: '100%', height: '3px', background: '#1a2332', borderRadius: '2px',
          }}>
            <div style={{
              width: `${timePct}%`, height: '100%', background: '#586e75',
              borderRadius: '2px', transition: 'width 0.3s',
            }} />
          </div>
        </div>

        {/* Turn progress bar (progress within current turn) */}
        <div style={{ marginBottom: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
            <span style={{ color: '#586e75', fontSize: '0.65rem' }}>TURN PROGRESS</span>
            <span style={{ color: '#4ecdc4', fontSize: '0.7rem' }}>{tickInTurn}/{ruleset.ticksPerTurn}</span>
          </div>
          <div style={{
            width: '100%', height: '6px', background: '#1a2332', borderRadius: '3px',
          }}>
            <div style={{
              width: `${turnProgressPct}%`, height: '100%', background: '#4ecdc4',
              borderRadius: '3px', transition: 'width 0.1s linear',
            }} />
          </div>
        </div>

        {/* Quick stats */}
        <div style={{
          display: 'flex', gap: '10px', paddingTop: '6px',
          borderTop: '1px solid #1a2332', fontSize: '0.7rem', color: '#586e75',
        }}>
          <span title="Passengers">{state.totalProcessedPassengers} pax</span>
          <span title="Stations">{stationCount} stn</span>
          <span title="Lines">{lineCount} ln</span>
          <span title="Trains">{trainCount} trn</span>
        </div>
      </div>

      {/* Right: Pause button */}
      <div style={{ pointerEvents: 'auto' }}>
        <button
          onClick={paused ? onResume : onPause}
          style={{
            background: 'rgba(13,17,23,0.92)',
            color: paused ? '#ffe66d' : '#4ecdc4',
            border: `1px solid ${paused ? '#ffe66d' : '#243447'}`,
            borderRadius: '4px',
            padding: '8px 14px',
            fontFamily: 'monospace', cursor: 'pointer', fontSize: '0.85rem',
          }}
        >
          {paused ? '[ PLAY ]' : '[ PAUSE ]'}
        </button>
      </div>
    </div>
  );
}
