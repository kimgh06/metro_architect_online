'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { GameManager, type BuildMode } from '@/game/GameManager';
import type { SimulationState } from '@metro/sim';
import { BuildPanel } from '@/ui/components/BuildPanel';
import { GameHud } from '@/ui/components/GameHud';
import { HeatmapToggle } from '@/ui/components/HeatmapToggle';
import { LineManager } from '@/ui/components/LineManager';
import { GameOverScreen } from '@/ui/components/GameOverScreen';
import { MicroBadge } from '@/ui/components/MicroBadge';
import { SettingsModal } from '@/ui/components/SettingsModal';
import { ActionGuide } from '@/ui/components/ActionGuide';
import { uploadReplay } from '@/game/ReplayUploader';
import type { HeatmapMode } from '@/game/renderer/HeatmapRenderer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:2701';

export default function GameClient() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<GameManager | null>(null);

  const [state, setState] = useState<SimulationState | null>(null);
  const [buildMode, setBuildMode] = useState<BuildMode>('select');
  const [heatmapMode, setHeatmapMode] = useState<HeatmapMode>('off');
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ rank?: number; error?: string }>();
  const [loaded, setLoaded] = useState(false);

  // Initialize game (handles React StrictMode double-mount)
  useEffect(() => {
    if (!canvasRef.current) return;
    let destroyed = false;
    let localGm: GameManager | null = null;

    async function startGame() {
      console.log('[GC] startGame()');
      const token = localStorage.getItem('token');
      if (!token) {
        console.warn('[GC] no token found, redirecting to /');
        window.location.href = '/';
        return;
      }

      // Request game session from server
      try {
        console.log('[GC] fetching game session from', API_URL);
        const res = await fetch(`${API_URL}/game/start`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (destroyed) return;
        if (!res.ok) {
          console.warn('[GC] server responded', res.status, '- falling back to offline mode');
          await initGame(Date.now(), 'offline', canvasRef.current!);
          return;
        }
        const data = await res.json();
        if (destroyed) return;
        console.log('[GC] session received | seed:', data.seed);
        await initGame(data.seed, data.hmacToken, canvasRef.current!);
      } catch (err) {
        if (destroyed) return;
        console.warn('[GC] fetch failed, offline mode |', err);
        await initGame(Date.now(), 'offline', canvasRef.current!);
      }
    }

    async function initGame(seed: number, hmacToken: string, container: HTMLElement) {
      if (destroyed) return;
      console.log('[GC] initGame | seed:', seed, '| offline:', hmacToken === 'offline');

      // Clean up any previous canvas elements (StrictMode re-mount)
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }

      const gm = new GameManager(seed, hmacToken, container, {
        onStateUpdate: (s) => {
          if (!destroyed) setState({ ...s });
        },
        onGameOver: (s, sc) => {
          if (destroyed) return;
          console.log('[GC] onGameOver | score:', sc, '| reason:', s.gameOverReason);
          setState({ ...s });
          setScore(sc);
          setGameOver(true);
        },
        onActionResult: (ok, err) => {
          if (!ok) console.warn('[GC] action failed:', err);
        },
      });
      localGm = gm;
      gameRef.current = gm;
      console.log('[GC] awaiting gm.ready...');
      await gm.ready;
      if (destroyed) {
        console.log('[GC] destroyed during init, aborting');
        gm.destroy();
        return;
      }
      console.log('[GC] gm.ready resolved, starting game');
      gm.start();
      setLoaded(true);
    }

    startGame();

    return () => {
      console.log('[GC] cleanup - destroying GameManager');
      destroyed = true;
      if (localGm) {
        localGm.destroy();
        localGm = null;
      }
      gameRef.current = null;
      setLoaded(false);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      console.log('[GC] keydown |', e.key);
      if (e.key === '1') handleBuildMode('select');
      else if (e.key === '2') handleBuildMode('track');
      else if (e.key === '3') handleBuildMode('station');
      else if (e.key === '4') handleBuildMode('line');
      else if (e.key === ' ') {
        e.preventDefault();
        if (paused) handleResume();
        else handlePause();
      }
      else if (e.key === 'Escape') setSettingsOpen((o) => !o);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [paused]);

  const handleBuildMode = useCallback((mode: BuildMode) => {
    setBuildMode(mode);
    gameRef.current?.setBuildMode(mode);
  }, []);

  const handlePause = useCallback(() => {
    setPaused(true);
    gameRef.current?.pause();
  }, []);

  const handleResume = useCallback(() => {
    setPaused(false);
    gameRef.current?.start();
  }, []);

  const handleHeatmapChange = useCallback((mode: HeatmapMode) => {
    setHeatmapMode(mode);
    gameRef.current?.setHeatmapMode(mode);
  }, []);

  const handleUpload = useCallback(async () => {
    const gm = gameRef.current;
    if (!gm) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setUploadResult({ error: 'Not logged in' });
      return;
    }

    setUploading(true);
    try {
      // Get active season
      const seasonRes = await fetch(`${API_URL}/seasons/active`);
      if (!seasonRes.ok) {
        setUploadResult({ error: 'No active season' });
        setUploading(false);
        return;
      }
      const season = await seasonRes.json();

      const recorder = gm.getReplay();
      const currentState = gm.getState();
      const replay = recorder.toReplay(currentState.tick, gm.getHmacToken());

      const result = await uploadReplay(replay, season.id, token);
      if (result.success) {
        setUploadResult({ rank: result.rank });
      } else {
        setUploadResult({ error: result.error });
      }
    } catch {
      setUploadResult({ error: 'Upload failed' });
    }
    setUploading(false);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <div ref={canvasRef} style={{ width: '100%', height: '100%' }} id="game-canvas" />

      {!loaded && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontFamily: 'monospace', color: '#4ecdc4',
        }}>
          Loading...
        </div>
      )}

      {loaded && state && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <GameHud state={state} paused={paused} onPause={handlePause} onResume={handleResume} />
          <BuildPanel currentMode={buildMode} onModeChange={handleBuildMode} funds={state.economy.funds} />
          <HeatmapToggle mode={heatmapMode} onChange={handleHeatmapChange} />
          <LineManager
            state={state}
            onCreateLine={(sIds, name, color) => {
              gameRef.current?.executeAction({
                type: 'CREATE_LINE', stationIds: sIds, name, color,
              });
            }}
            onAddTrain={(lineId, tier) => {
              gameRef.current?.executeAction({ type: 'ADD_TRAIN', lineId, tier });
            }}
            onRemoveTrain={(lineId) => {
              gameRef.current?.executeAction({ type: 'REMOVE_TRAIN', lineId });
            }}
          />
          <ActionGuide
            state={state}
            buildMode={buildMode}
            trackStarted={gameRef.current?.hasTrackStart() ?? false}
          />
          <MicroBadge
            consecutiveSurplus={state.economy.consecutiveSurplusTurns}
            totalPassengers={state.totalProcessedPassengers}
            maxPassengerRecord={state.economy.maxConsecutiveSurplus * 100}
          />
        </div>
      )}

      {gameOver && state && (
        <GameOverScreen
          reason={state.gameOverReason || 'Game Complete'}
          score={score}
          totalPassengers={state.totalProcessedPassengers}
          onUpload={handleUpload}
          onMenu={() => { window.location.href = '/'; }}
          uploading={uploading}
          uploadResult={uploadResult}
        />
      )}

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
