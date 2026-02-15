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

    // Find coordinate bounds to calculate offset
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const row of city) {
      for (const cell of row) {
        minX = Math.min(minX, cell.pos.x);
        maxX = Math.max(maxX, cell.pos.x);
        minY = Math.min(minY, cell.pos.y);
        maxY = Math.max(maxY, cell.pos.y);
      }
    }

    // Draw zones using cell.pos
    this.zoneGraphics.clear();
    for (const row of city) {
      for (const cell of row) {
        const color = ZONE_COLORS[cell.zone];
        const renderX = (cell.pos.x - minX) * CELL_SIZE;
        const renderY = (cell.pos.y - minY) * CELL_SIZE;
        this.zoneGraphics.rect(renderX, renderY, CELL_SIZE, CELL_SIZE);
        this.zoneGraphics.fill(color);
      }
    }

    // Draw grid lines
    const gridWidth = maxX - minX + 1;
    const gridHeight = maxY - minY + 1;
    this.gridGraphics.clear();
    for (let x = 0; x <= gridWidth; x++) {
      const isAccent = (minX + x) % 5 === 0;
      this.gridGraphics.moveTo(x * CELL_SIZE, 0);
      this.gridGraphics.lineTo(x * CELL_SIZE, gridHeight * CELL_SIZE);
      this.gridGraphics.stroke({
        width: GRID_LINE_WIDTH,
        color: isAccent ? THEME.gridLineAccent : THEME.gridLine,
      });
    }
    for (let y = 0; y <= gridHeight; y++) {
      const isAccent = (minY + y) % 5 === 0;
      this.gridGraphics.moveTo(0, y * CELL_SIZE);
      this.gridGraphics.lineTo(gridWidth * CELL_SIZE, y * CELL_SIZE);
      this.gridGraphics.stroke({
        width: GRID_LINE_WIDTH,
        color: isAccent ? THEME.gridLineAccent : THEME.gridLine,
      });
    }
  }
}
