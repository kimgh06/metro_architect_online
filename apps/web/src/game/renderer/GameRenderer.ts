import { Application, Container } from 'pixi.js';
import type { SimulationState } from '@metro/sim';
import { CityRenderer } from './CityRenderer';
import { RailRenderer } from './RailRenderer';
import { HudRenderer } from './HudRenderer';
import { GhostRenderer } from './GhostRenderer';
import { HeatmapRenderer } from './HeatmapRenderer';
import { AnimationManager } from './AnimationManager';
import { THEME, CELL_SIZE } from './theme';

export class GameRenderer {
  app: Application;
  worldContainer: Container;
  uiContainer: Container;

  city: CityRenderer;
  rail: RailRenderer;
  hud: HudRenderer;
  ghost: GhostRenderer;
  heatmap: HeatmapRenderer;
  animations: AnimationManager;

  private initialized = false;
  private cityWidth = 0;
  private cityHeight = 0;

  constructor() {
    this.app = new Application();
    this.worldContainer = new Container();
    this.uiContainer = new Container();

    this.city = new CityRenderer();
    this.rail = new RailRenderer();
    this.hud = new HudRenderer();
    this.ghost = new GhostRenderer();
    this.heatmap = new HeatmapRenderer();
    this.animations = new AnimationManager();
  }

  async init(container: HTMLElement): Promise<void> {
    console.log('[GR] init start | container:', container.id || container.tagName, container.clientWidth, 'x', container.clientHeight);
    await this.app.init({
      background: THEME.bg,
      resizeTo: container,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });
    container.appendChild(this.app.canvas);
    console.log('[GR] PixiJS app initialized | canvas:', this.app.canvas.width, 'x', this.app.canvas.height);

    // World layer (scrollable)
    this.app.stage.addChild(this.worldContainer);
    this.worldContainer.addChild(this.city.container);
    this.worldContainer.addChild(this.heatmap.container);
    this.worldContainer.addChild(this.rail.container);
    this.worldContainer.addChild(this.ghost.container);
    this.worldContainer.addChild(this.animations.container);

    // UI layer (fixed) - HUD is handled by React overlay, keep container for future use
    this.app.stage.addChild(this.uiContainer);

    // Enable interactive events on stage
    this.app.stage.eventMode = 'static';
    this.app.stage.hitArea = this.app.screen;
    console.log('[GR] stage events enabled | hitArea:', this.app.screen.width, 'x', this.app.screen.height);

    this.initialized = true;
    console.log('[GR] init complete');
  }

  render(state: SimulationState): void {
    if (!this.initialized) return;

    this.rail.render(state);
    this.heatmap.render(state);
    this.animations.update();
    this.animations.showEdgeWarning(this.app.screen.width, this.app.screen.height, state.trust);
  }

  /** Render city grid (call once at start) */
  renderCity(state: SimulationState): void {
    this.city.render(state.city);
    this.cityWidth = state.cityWidth;
    this.cityHeight = state.cityHeight;

    // Center the world
    const cityPixelW = state.cityWidth * CELL_SIZE;
    const cityPixelH = state.cityHeight * CELL_SIZE;
    this.worldContainer.position.set(
      (this.app.screen.width - cityPixelW) / 2,
      (this.app.screen.height - cityPixelH) / 2,
    );
    console.log('[GR] renderCity | grid:', this.cityWidth, 'x', this.cityHeight, '| cellSize:', CELL_SIZE, '| worldOffset:', this.worldContainer.position.x.toFixed(0), this.worldContainer.position.y.toFixed(0));
  }

  /** Convert screen coordinates to grid position (null if outside city bounds) */
  screenToGrid(screenX: number, screenY: number): { x: number; y: number } | null {
    const localX = screenX - this.worldContainer.position.x;
    const localY = screenY - this.worldContainer.position.y;
    const gx = Math.floor(localX / CELL_SIZE);
    const gy = Math.floor(localY / CELL_SIZE);
    if (gx < 0 || gx >= this.cityWidth || gy < 0 || gy >= this.cityHeight) {
      console.log('[GR] screenToGrid | out of bounds | screen:', screenX.toFixed(0), screenY.toFixed(0), '| grid:', gx, gy, '| bounds:', this.cityWidth, this.cityHeight);
      return null;
    }
    return { x: gx, y: gy };
  }

  destroy(): void {
    this.app.destroy(true);
  }
}
