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
  private currentState: SimulationState | null = null;

  // Camera control
  private cameraEnabled = false;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private worldStartX = 0;
  private worldStartY = 0;
  private minZoom = 0.5;
  private maxZoom = 2.5;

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

    // Setup camera controls
    this.setupCameraControls();

    // Setup continuous render loop (60fps)
    this.app.ticker.add(() => {
      if (this.currentState) {
        this.rail.render(this.currentState);
        this.heatmap.render(this.currentState);
        this.animations.update();
        this.animations.showEdgeWarning(this.app.screen.width, this.app.screen.height, this.currentState.trust);
      }
    });

    this.initialized = true;
    console.log('[GR] init complete | ticker added for continuous rendering');
  }

  render(state: SimulationState): void {
    if (!this.initialized) return;

    // Check if city size changed (expansion)
    if (state.cityWidth !== this.cityWidth || state.cityHeight !== this.cityHeight) {
      console.log('[GR] city size changed | old:', this.cityWidth, 'x', this.cityHeight, '| new:', state.cityWidth, 'x', state.cityHeight);
      this.renderCity(state);
    }

    // Update state reference for continuous render loop
    this.currentState = state;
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
    if (!this.currentState) return null;

    // Calculate minX/minY offset from city (same as renderers)
    let minX = 0, minY = 0;
    if (this.currentState.city.length > 0) {
      minX = Infinity;
      minY = Infinity;
      for (const row of this.currentState.city) {
        for (const cell of row) {
          minX = Math.min(minX, cell.pos.x);
          minY = Math.min(minY, cell.pos.y);
        }
      }
    }

    const scale = this.worldContainer.scale.x;
    const localX = (screenX - this.worldContainer.position.x) / scale;
    const localY = (screenY - this.worldContainer.position.y) / scale;
    // Convert to grid coordinates WITH offset (to match cell.pos)
    const gx = Math.floor(localX / CELL_SIZE) + minX;
    const gy = Math.floor(localY / CELL_SIZE) + minY;

    // Use cityMap for precise coordinate validation (O(1) lookup)
    const cellKey = `${gx},${gy}`;
    if (!this.currentState.cityMap[cellKey]) {
      console.log('[GR] screenToGrid | out of bounds | screen:', screenX.toFixed(0), screenY.toFixed(0), '| grid:', gx, gy, '| minX:', minX, 'minY:', minY);
      return null;
    }

    return { x: gx, y: gy };
  }

  /** Setup camera control event listeners */
  private setupCameraControls(): void {
    const canvas = this.app.canvas;

    // Mouse wheel for zoom (always enabled)
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();

      const delta = -e.deltaY;
      const zoomFactor = delta > 0 ? 1.1 : 0.9;

      // Get mouse position relative to canvas
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Calculate new scale
      const oldScale = this.worldContainer.scale.x;
      let newScale = oldScale * zoomFactor;
      newScale = Math.max(this.minZoom, Math.min(this.maxZoom, newScale));

      if (newScale === oldScale) return;

      // Zoom towards mouse position
      const worldPosX = (mouseX - this.worldContainer.position.x) / oldScale;
      const worldPosY = (mouseY - this.worldContainer.position.y) / oldScale;

      this.worldContainer.scale.set(newScale);

      this.worldContainer.position.x = mouseX - worldPosX * newScale;
      this.worldContainer.position.y = mouseY - worldPosY * newScale;

      console.log('[GR] zoom | scale:', newScale.toFixed(2), '| pos:', this.worldContainer.position.x.toFixed(0), this.worldContainer.position.y.toFixed(0));
    }, { passive: false });

    // Mouse drag for pan
    canvas.addEventListener('pointerdown', (e) => {
      if (!this.cameraEnabled) return;
      if (e.button !== 0) return; // Only left button

      this.isDragging = true;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.worldStartX = this.worldContainer.position.x;
      this.worldStartY = this.worldContainer.position.y;
      canvas.style.cursor = 'grabbing';
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.cameraEnabled || !this.isDragging) return;

      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;

      this.worldContainer.position.x = this.worldStartX + dx;
      this.worldContainer.position.y = this.worldStartY + dy;
    });

    const endDrag = () => {
      if (this.isDragging) {
        this.isDragging = false;
        canvas.style.cursor = this.cameraEnabled ? 'grab' : 'default';
      }
    };

    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointerleave', endDrag);
  }

  /** Enable camera controls (zoom/pan) */
  enableCamera(): void {
    this.cameraEnabled = true;
    this.app.canvas.style.cursor = 'grab';
    console.log('[GR] camera enabled');
  }

  /** Disable camera controls */
  disableCamera(): void {
    this.cameraEnabled = false;
    this.isDragging = false;
    this.app.canvas.style.cursor = 'default';
    console.log('[GR] camera disabled');
  }

  /** Check if camera controls are enabled */
  isCameraEnabled(): boolean {
    return this.cameraEnabled;
  }

  /** Reset camera to initial position and zoom */
  resetCamera(): void {
    this.worldContainer.scale.set(1);
    const cityPixelW = this.cityWidth * CELL_SIZE;
    const cityPixelH = this.cityHeight * CELL_SIZE;
    this.worldContainer.position.set(
      (this.app.screen.width - cityPixelW) / 2,
      (this.app.screen.height - cityPixelH) / 2,
    );
    console.log('[GR] camera reset');
  }

  destroy(): void {
    this.app.destroy(true);
  }
}
