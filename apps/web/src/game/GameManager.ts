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

export type BuildMode = 'track' | 'station' | 'select' | 'line';

export interface GameCallbacks {
  onStateUpdate: (state: SimulationState) => void;
  onGameOver: (state: SimulationState, score: number) => void;
  onActionResult: (success: boolean, error?: string) => void;
}

export class GameManager {
  private state: SimulationState;
  private ruleset: Ruleset;
  private gameLoop: GameLoop;
  private renderer: GameRenderer;
  private inputRecorder: InputRecorder;
  private callbacks: GameCallbacks;

  private running = false;
  private tickInterval: ReturnType<typeof setInterval> | null = null;
  private buildMode: BuildMode = 'select';
  private trackStart: GridPos | null = null;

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
    this.gameLoop = new GameLoop(seed, this.ruleset, this.state);
    this.renderer = new GameRenderer();
    this.inputRecorder = new InputRecorder(
      seed, this.ruleset.version,
      this.state.cityWidth, this.state.cityHeight,
    );
    this.callbacks = callbacks;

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
    console.log('[GM] initRenderer complete');
  }

  private setupInputHandlers(): void {
    const stage = this.renderer.app.stage;

    stage.on('pointerdown', (e) => {
      console.log('[GM] pointerdown | screen:', e.globalX.toFixed(0), e.globalY.toFixed(0), '| mode:', this.buildMode);
      const pos = this.renderer.screenToGrid(e.globalX, e.globalY);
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
      }
    });

    let moveLogCounter = 0;
    stage.on('pointermove', (e) => {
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
    console.log('[GM] start() | tick loop begins (200ms interval)');
    this.running = true;
    this.tickInterval = setInterval(() => this.tick(), 200);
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
      this.callbacks.onGameOver(this.state, score);
      return;
    }

    const input = this.inputRecorder.flushTick(this.state.tick);
    this.gameLoop.processTick(this.state, input);
    this.renderer.render(this.state);
    this.callbacks.onStateUpdate(this.state);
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
      case 'ADD_TRAIN':
        if (funds < this.ruleset.economy.trainCost) return 'Insufficient funds for train';
        break;
    }
    return null;
  }

  /** Set build mode */
  setBuildMode(mode: BuildMode): void {
    console.log('[GM] setBuildMode |', mode);
    this.buildMode = mode;
    this.trackStart = null;
    this.renderer.ghost.clear();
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

  /** Set heatmap mode */
  setHeatmapMode(mode: 'demand' | 'congestion' | 'off'): void {
    this.renderer.heatmap.setMode(mode);
  }

  /** Destroy and clean up */
  destroy(): void {
    console.log('[GM] destroy()');
    this.pause();
    this.renderer.destroy();
  }
}
