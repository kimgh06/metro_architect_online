import { Container, Graphics } from 'pixi.js';
import type { Cell, ZoneType } from '@metro/sim';
import { THEME, CELL_SIZE, GRID_LINE_WIDTH } from './theme';

const ZONE_COLORS: Record<ZoneType, number> = {
  R: THEME.zoneR,
  C: THEME.zoneC,
  I: THEME.zoneI,
  empty: THEME.zoneEmpty,
};

export class CityRenderer {
  container: Container;
  private gridGraphics: Graphics;
  private zoneGraphics: Graphics;

  constructor() {
    this.container = new Container();
    this.zoneGraphics = new Graphics();
    this.gridGraphics = new Graphics();
    this.container.addChild(this.zoneGraphics);
    this.container.addChild(this.gridGraphics);
  }

  render(city: Cell[][]): void {
    const h = city.length;
    const w = city[0].length;

    // Draw zones
    this.zoneGraphics.clear();
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const cell = city[y][x];
        const color = ZONE_COLORS[cell.zone];
        this.zoneGraphics.rect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        this.zoneGraphics.fill(color);
      }
    }

    // Draw grid lines
    this.gridGraphics.clear();
    for (let x = 0; x <= w; x++) {
      const isAccent = x % 5 === 0;
      this.gridGraphics.moveTo(x * CELL_SIZE, 0);
      this.gridGraphics.lineTo(x * CELL_SIZE, h * CELL_SIZE);
      this.gridGraphics.stroke({
        width: GRID_LINE_WIDTH,
        color: isAccent ? THEME.gridLineAccent : THEME.gridLine,
      });
    }
    for (let y = 0; y <= h; y++) {
      const isAccent = y % 5 === 0;
      this.gridGraphics.moveTo(0, y * CELL_SIZE);
      this.gridGraphics.lineTo(w * CELL_SIZE, y * CELL_SIZE);
      this.gridGraphics.stroke({
        width: GRID_LINE_WIDTH,
        color: isAccent ? THEME.gridLineAccent : THEME.gridLine,
      });
    }
  }
}
