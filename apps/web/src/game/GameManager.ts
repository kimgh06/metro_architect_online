import {
  createInitialState,
  loadRuleset,
  GameLoop,
  ScoreCalculator,
  type SimulationState,
  type Ruleset,
  type PlayerAction,
  type GridPos,
} from '@metro/sim';
import { TrackManager } from '@metro/sim';
import { GameRenderer } from './renderer/GameRenderer';
import { InputRecorder } from './InputRecorder';
import { AudioManager } from './audio/AudioManager';

export type BuildMode = 'track' | 'station' | 'move' | 'line';

export interface GameCallbacks {
  onStateUpdate: (state: SimulationState) => void;
  onGameOver: (state: SimulationState, score: number) => void;
  onActionResult: (success: boolean, error?: string) => void;
  onStationHover?: (stationId: string | null) => void;
  onStationClick?: (stationId: string) => void;
  onTurnEnd?: (turnNumber: number, revenue: number, maintenance: number, profit: number) => void;
  onSelectedStationsChange?: (stationIds: string[]) => void;
}

export class GameManager {
  private state: SimulationState;
  private ruleset: Ruleset;
  private gameLoop: GameLoop;
  private renderer: GameRenderer;
  private inputRecorder: InputRecorder;
  private callbacks: GameCallbacks;
  private audio: AudioManager;

  private running = false;
  private tickInterval: ReturnType<typeof setInterval> | null = null;
  private buildMode: BuildMode = 'move';
  private trackStart: GridPos | null = null;
  private selectedStations: string[] = []; // For line creation

  private seed: number;
  private hmacToken: string;
  private readyPromise: Promise<void>;

  constructor(
    seed: number,
    hmacToken: string,
    container: HTMLElement,
    callbacks: GameCallbacks,
  ) {
    console.log('[GM] constructor | seed:', seed, '| hmacToken:', hmacToken.slice(0, 8) + '...');
    this.seed = seed;
    this.hmacToken = hmacToken;
    this.ruleset = loadRuleset();
    console.log('[GM] ruleset loaded | version:', this.ruleset.version);
    this.state = createInitialState(seed, this.ruleset);
    console.log('[GM] initial state created | city:', this.state.cityWidth, 'x', this.state.cityHeight, '| funds:', this.state.economy.funds);
    this.gameLoop = new GameLoop(seed, this.ruleset, this.state, this.handleTurnEnd.bind(this));
    this.renderer = new GameRenderer();
    this.inputRecorder = new InputRecorder(
      seed, this.ruleset.version,
      this.state.cityWidth, this.state.cityHeight,
    );
    this.callbacks = callbacks;
    this.audio = new AudioManager();

    this.readyPromise = this.initRenderer(container).catch((err) => {
      console.error('[GM] init failed:', err);
      throw err;
    });
  }

  /** Wait for renderer initialization to complete */
  get ready(): Promise<void> {
    return this.readyPromise;
  }

  private async initRenderer(container: HTMLElement): Promise<void> {
    console.log('[GM] initRenderer start');
    await this.renderer.init(container);
    console.log('[GM] renderer.init done');
    this.renderer.renderCity(this.state);
    console.log('[GM] renderCity done');
    this.setupInputHandlers();
    console.log('[GM] input handlers registered');
    this.renderer.render(this.state);

    // Initialize camera based on initial build mode
    if (this.buildMode === 'move') {
      this.renderer.enableCamera();
      console.log('[GM] initial camera enabled for move mode');
    }

    console.log('[GM] initRenderer complete');
  }

  private setupInputHandlers(): void {
    const stage = this.renderer.app.stage;

    stage.on('pointerdown', (e) => {
      const pos = this.renderer.screenToGrid(e.globalX, e.globalY);

      // Station click detection in move mode (when camera is enabled)
      if (this.renderer.isCameraEnabled() && pos && this.callbacks.onStationClick) {
        const station = Object.values(this.state.stations).find(
          (s) => s.pos.x === pos.x && s.pos.y === pos.y
        );
        if (station) {
          this.callbacks.onStationClick(station.id);
          return; // Don't process as camera pan
        }
      }

      // Skip build input if camera is enabled
      if (this.renderer.isCameraEnabled()) return;

      console.log('[GM] pointerdown | screen:', e.globalX.toFixed(0), e.globalY.toFixed(0), '| mode:', this.buildMode);
      if (!pos) {
        console.log('[GM] pointerdown | outside grid bounds');
        return;
      }
      console.log('[GM] pointerdown | grid:', pos.x, pos.y);

      if (this.buildMode === 'track') {
        if (!this.trackStart) {
          this.trackStart = pos;
          console.log('[GM] track start set:', pos.x, pos.y);
        } else {
          console.log('[GM] track end:', pos.x, pos.y, '| from:', this.trackStart.x, this.trackStart.y);
          this.executeAction({
            type: 'BUILD_TRACK',
            from: this.trackStart,
            to: pos,
          });
          this.trackStart = null;
          this.renderer.ghost.clear();
        }
      } else if (this.buildMode === 'station') {
        console.log('[GM] build station at:', pos.x, pos.y);
        this.executeAction({ type: 'BUILD_STATION', pos });
      } else if (this.buildMode === 'line') {
        // Find station at this position
        const station = Object.values(this.state.stations).find(
          (s) => s.pos.x === pos.x && s.pos.y === pos.y
        );
        if (station) {
          // Toggle selection
          const idx = this.selectedStations.indexOf(station.id);
          if (idx >= 0) {
            this.selectedStations.splice(idx, 1);
            console.log('[GM] station deselected:', station.name, '| remaining:', this.selectedStations.length);
          } else {
            this.selectedStations.push(station.id);
            console.log('[GM] station selected:', station.name, '| total:', this.selectedStations.length);
          }
          this.updateLinePreview();
          this.callbacks.onSelectedStationsChange?.(this.selectedStations);
        }
      }
    });

    let moveLogCounter = 0;
    let lastHoveredStation: string | null = null;

    stage.on('pointermove', (e) => {
      const pos = this.renderer.screenToGrid(e.globalX, e.globalY);

      // Station hover detection (works in all modes)
      if (pos && this.callbacks.onStationHover) {
        const station = Object.values(this.state.stations).find(
          (s) => s.pos.x === pos.x && s.pos.y === pos.y
        );
        const hoveredId = station?.id || null;
        if (hoveredId !== lastHoveredStation) {
          lastHoveredStation = hoveredId;
          this.callbacks.onStationHover(hoveredId);
        }
      }

      // Skip build preview if camera is enabled
      if (this.renderer.isCameraEnabled()) return;

      if (this.buildMode === 'track' && this.trackStart) {
        const pos = this.renderer.screenToGrid(e.globalX, e.globalY);
        if (pos) {
          const cost = TrackManager.calculateCost(this.trackStart, pos, this.ruleset);
          const canAfford = this.state.economy.funds >= cost;
          if (moveLogCounter++ % 30 === 0) {
            console.log('[GM] ghost track | from:', this.trackStart.x, this.trackStart.y, '→', pos.x, pos.y, '| cost:', cost, '| afford:', canAfford);
          }
          this.renderer.ghost.showTrackGhost(this.trackStart, pos, cost, canAfford);
        }
      } else if (this.buildMode === 'station') {
        const pos = this.renderer.screenToGrid(e.globalX, e.globalY);
        if (pos) {
          const cost = this.ruleset.economy.stationCost;
          const canAfford = this.state.economy.funds >= cost;
          if (moveLogCounter++ % 30 === 0) {
            console.log('[GM] ghost station | pos:', pos.x, pos.y, '| cost:', cost, '| afford:', canAfford);
          }
          this.renderer.ghost.showStationGhost(pos, cost, canAfford);
        }
      }
    });
  }

  /** Start the game tick loop */
  start(): void {
    if (this.running) {
      console.log('[GM] start() called but already running');
      return;
    }
    console.log('[GM] start() | tick loop begins (100ms interval)');
    this.running = true;
    this.tickInterval = setInterval(() => this.tick(), 100);
  }

  /** Pause the game */
  pause(): void {
    console.log('[GM] pause()');
    this.running = false;
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
  }

  /** Process one tick */
  private tick(): void {
    if (this.state.gameOver) {
      this.pause();
      const score = ScoreCalculator.calculate(this.state, this.ruleset);
      this.audio.playSFX('game_over');
      this.callbacks.onGameOver(this.state, score);
      return;
    }

    // Process tick (turn end callback is now handled inside GameLoop)
    const input = this.inputRecorder.flushTick(this.state.tick);
    this.gameLoop.processTick(this.state, input);

    this.renderer.render(this.state);
    this.callbacks.onStateUpdate(this.state);
  }

  /** Handle turn end with sound effects */
  private handleTurnEnd(turnNumber: number, revenue: number, maintenance: number, profit: number): void {
    // Play sound based on profit/loss
    if (profit > 0) {
      this.audio.playSFX('revenue_gain');
    } else if (profit < 0) {
      this.audio.playSFX('revenue_loss');
    }

    // Play turn end notification sound
    this.audio.playSFX('turn_end');

    // Call original callback
    if (this.callbacks.onTurnEnd) {
      this.callbacks.onTurnEnd(turnNumber, revenue, maintenance, profit);
    }
  }

  /** Execute a player action with immediate pre-validation */
  executeAction(action: PlayerAction): void {
    console.log('[GM] executeAction |', action.type, JSON.stringify(action));
    const error = this.preValidate(action);
    if (error) {
      console.warn('[GM] action rejected |', action.type, '|', error);
      this.callbacks.onActionResult(false, error);
      return;
    }
    console.log('[GM] action queued |', action.type);
    this.inputRecorder.addAction(action);
    this.callbacks.onActionResult(true);

    // Play sound effects based on action type through AudioManager
    switch (action.type) {
      case 'BUILD_STATION':
        this.audio.playSFX('station_build');
        break;
      case 'BUILD_TRACK':
        this.audio.playSFX('track_build');
        break;
      case 'ADD_TRAIN':
        this.audio.playSFX('train_add');
        break;
      case 'CREATE_LINE':
        this.audio.playSFX('ui_click');
        break;
    }
  }

  /** Quick pre-validation without mutating state */
  private preValidate(action: PlayerAction): string | null {
    const { funds } = this.state.economy;
    switch (action.type) {
      case 'BUILD_TRACK': {
        const cost = TrackManager.calculateCost(action.from, action.to, this.ruleset);
        if (funds < cost) return 'Insufficient funds for track';
        break;
      }
      case 'BUILD_STATION':
        if (funds < this.ruleset.economy.stationCost) return 'Insufficient funds for station';
        break;
      case 'ADD_TRAIN': {
        const tierConfig = this.ruleset.train.tiers[action.tier];
        const cost = tierConfig ? tierConfig.cost : this.ruleset.economy.trainCost;
        if (funds < cost) return 'Insufficient funds for train';
        break;
      }
    }
    return null;
  }

  /** Set build mode */
  setBuildMode(mode: BuildMode): void {
    console.log('[GM] setBuildMode |', mode);
    this.buildMode = mode;
    this.trackStart = null;
    this.selectedStations = [];
    this.renderer.ghost.clear();

    // Enable camera only in move mode
    if (mode === 'move') {
      this.renderer.enableCamera();
    } else {
      this.renderer.disableCamera();
    }
  }

  /** Update line preview ghost */
  private updateLinePreview(): void {
    if (this.buildMode !== 'line') {
      this.renderer.ghost.clear();
      return;
    }

    const stations = this.selectedStations
      .map((id) => this.state.stations[id])
      .filter((s) => s !== undefined);

    this.renderer.ghost.showLinePreview(stations);
  }

  /** Get selected stations for line creation */
  getSelectedStations(): string[] {
    return [...this.selectedStations];
  }

  /** Set selected stations (for line editing) */
  setSelectedStations(stationIds: string[]): void {
    this.selectedStations = [...stationIds];
    this.updateLinePreview();
    this.callbacks.onSelectedStationsChange?.(this.selectedStations);
  }

  /** Clear selected stations */
  clearSelectedStations(): void {
    this.selectedStations = [];
    this.renderer.ghost.clear();
    this.callbacks.onSelectedStationsChange?.(this.selectedStations);
  }

  /** Get current build mode */
  getBuildMode(): BuildMode {
    return this.buildMode;
  }

  /** Whether track start point is set (for UI hint) */
  hasTrackStart(): boolean {
    return this.trackStart !== null;
  }

  /** Get the replay for upload */
  getReplay(): ReturnType<InputRecorder['getRecorder']> {
    return this.inputRecorder.getRecorder();
  }

  /** Get current state (read-only access) */
  getState(): SimulationState {
    return this.state;
  }

  /** Get HMAC token */
  getHmacToken(): string {
    return this.hmacToken;
  }

  /** Get ruleset (read-only access) */
  getRuleset(): Ruleset {
    return this.ruleset;
  }

  /** Set heatmap mode */
  setHeatmapMode(mode: 'demand' | 'congestion' | 'off'): void {
    this.renderer.heatmap.setMode(mode);
  }

  /** Toggle camera controls */
  setCameraEnabled(enabled: boolean): void {
    if (enabled) {
      this.renderer.enableCamera();
      // Clear any active build state when enabling camera
      this.trackStart = null;
      this.renderer.ghost.clear();
    } else {
      this.renderer.disableCamera();
    }
  }

  /** Check if camera is enabled */
  isCameraEnabled(): boolean {
    return this.renderer.isCameraEnabled();
  }

  /** Reset camera to default position and zoom */
  resetCamera(): void {
    this.renderer.resetCamera();
  }

  /** Get audio manager (for volume/mute controls) */
  getAudioManager(): AudioManager {
    return this.audio;
  }

  /** Destroy and clean up */
  destroy(): void {
    console.log('[GM] destroy()');
    this.pause();
    this.renderer.destroy();
    this.audio.destroy();
  }
}
