import { Container, Graphics } from 'pixi.js';
import type { SimulationState } from '@metro/sim';
import { THEME, CELL_SIZE } from './theme';

export type HeatmapMode = 'demand' | 'congestion' | 'off';

export class HeatmapRenderer {
  container: Container;
  private graphics: Graphics;
  mode: HeatmapMode = 'off';

  constructor() {
    this.container = new Container();
    this.graphics = new Graphics();
    this.container.addChild(this.graphics);
    this.container.alpha = 0.5;
  }

  setMode(mode: HeatmapMode): void {
    this.mode = mode;
    if (mode === 'off') {
      this.graphics.clear();
    }
  }

  render(state: SimulationState): void {
    if (this.mode === 'off') return;
    this.graphics.clear();

    if (this.mode === 'demand') {
      this.renderDemandHeatmap(state);
    } else if (this.mode === 'congestion') {
      this.renderCongestionHeatmap(state);
    }
  }

  private renderDemandHeatmap(state: SimulationState): void {
    // Show population density per cell (R zones generate demand)
    for (let y = 0; y < state.cityHeight; y++) {
      for (let x = 0; x < state.cityWidth; x++) {
        const cell = state.city[y][x];
        if (cell.zone === 'R' && cell.population > 0) {
          const intensity = Math.min(1, cell.population / 1000);
          const color = lerpColor(THEME.heatmapLow, THEME.heatmapHigh, intensity);
          this.graphics.rect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
          this.graphics.fill({ color, alpha: intensity * 0.6 });
        }
      }
    }
  }

  private renderCongestionHeatmap(state: SimulationState): void {
    // Show station congestion as halos
    for (const station of Object.values(state.stations)) {
      if (station.waitingPassengers <= 0) continue;
      const ratio = Math.min(1, station.waitingPassengers / station.capacity);
      const cx = station.pos.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = station.pos.y * CELL_SIZE + CELL_SIZE / 2;
      const radius = CELL_SIZE * (0.5 + ratio * 1.5);
      const color = lerpColor(THEME.heatmapLow, THEME.heatmapHigh, ratio);

      this.graphics.circle(cx, cy, radius);
      this.graphics.fill({ color, alpha: ratio * 0.5 });
    }
  }
}

function lerpColor(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 0xff, ag = (a >> 8) & 0xff, ab = a & 0xff;
  const br = (b >> 16) & 0xff, bg = (b >> 8) & 0xff, bb = b & 0xff;
  const r = Math.trunc(ar + (br - ar) * t);
  const g = Math.trunc(ag + (bg - ag) * t);
  const bv = Math.trunc(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bv;
}
