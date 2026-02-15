import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import type { GridPos, Station } from '@metro/sim';
import { THEME, CELL_SIZE, TRACK_WIDTH } from './theme';

const COST_STYLE = new TextStyle({
  fontFamily: 'monospace',
  fontSize: 13,
  fontWeight: 'bold',
  fill: THEME.hudAccent,
  dropShadow: {
    color: 0x000000,
    blur: 2,
    distance: 1,
    alpha: 0.8,
  },
});

export class GhostRenderer {
  container: Container;
  private ghostGraphics: Graphics;
  private costText: Text;

  constructor() {
    this.container = new Container();
    this.ghostGraphics = new Graphics();
    this.costText = new Text({ text: '', style: COST_STYLE });
    this.costText.visible = false;
    this.container.addChild(this.ghostGraphics);
    this.container.addChild(this.costText);
  }

  /** Show ghost track preview */
  showTrackGhost(from: GridPos, to: GridPos, cost: number, canAfford: boolean): void {
    this.ghostGraphics.clear();

    const x1 = from.x * CELL_SIZE + CELL_SIZE / 2;
    const y1 = from.y * CELL_SIZE + CELL_SIZE / 2;
    const x2 = to.x * CELL_SIZE + CELL_SIZE / 2;
    const y2 = to.y * CELL_SIZE + CELL_SIZE / 2;

    const color = canAfford ? THEME.trackGhost : THEME.trackInvalid;
    const alpha = canAfford ? THEME.trackGhostAlpha : 0.6;

    // Dashed ghost line
    this.ghostGraphics.moveTo(x1, y1);
    this.ghostGraphics.lineTo(x2, y2);
    this.ghostGraphics.stroke({ width: TRACK_WIDTH, color, alpha });

    // Endpoint circles
    this.ghostGraphics.circle(x1, y1, 3);
    this.ghostGraphics.fill({ color, alpha });
    this.ghostGraphics.circle(x2, y2, 3);
    this.ghostGraphics.fill({ color, alpha });

    // Cost label
    this.costText.text = canAfford ? `$${cost}` : `$${cost} (!)`;
    this.costText.style.fill = canAfford ? THEME.hudAccent : THEME.deficit;
    this.costText.position.set((x1 + x2) / 2 - 15, (y1 + y2) / 2 - 18);
    this.costText.visible = true;
  }

  /** Show ghost station preview */
  showStationGhost(pos: GridPos, cost: number, canAfford: boolean): void {
    this.ghostGraphics.clear();

    const cx = pos.x * CELL_SIZE + CELL_SIZE / 2;
    const cy = pos.y * CELL_SIZE + CELL_SIZE / 2;
    const color = canAfford ? THEME.stationGlow : THEME.trackInvalid;

    this.ghostGraphics.circle(cx, cy, THEME.stationRadius + 2);
    this.ghostGraphics.stroke({ width: 2, color, alpha: 0.6 });

    this.costText.text = canAfford ? `$${cost}` : `$${cost} (!)`;
    this.costText.style.fill = canAfford ? THEME.hudAccent : THEME.deficit;
    this.costText.position.set(cx + 10, cy - 15);
    this.costText.visible = true;
  }

  /** Show line creation preview with selected stations */
  showLinePreview(selectedStations: Station[]): void {
    this.ghostGraphics.clear();
    this.costText.visible = false;

    if (selectedStations.length === 0) return;

    // Highlight selected stations
    for (const station of selectedStations) {
      const cx = station.pos.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = station.pos.y * CELL_SIZE + CELL_SIZE / 2;

      // Pulsing highlight ring
      this.ghostGraphics.circle(cx, cy, THEME.stationRadius + 4);
      this.ghostGraphics.stroke({ width: 2, color: THEME.hudAccent, alpha: 0.8 });
    }

    // Draw connection lines between consecutive selected stations
    if (selectedStations.length >= 2) {
      for (let i = 0; i < selectedStations.length - 1; i++) {
        const s1 = selectedStations[i];
        const s2 = selectedStations[i + 1];

        const x1 = s1.pos.x * CELL_SIZE + CELL_SIZE / 2;
        const y1 = s1.pos.y * CELL_SIZE + CELL_SIZE / 2;
        const x2 = s2.pos.x * CELL_SIZE + CELL_SIZE / 2;
        const y2 = s2.pos.y * CELL_SIZE + CELL_SIZE / 2;

        // Dashed preview line
        this.ghostGraphics.moveTo(x1, y1);
        this.ghostGraphics.lineTo(x2, y2);
        this.ghostGraphics.stroke({ width: TRACK_WIDTH + 1, color: THEME.hudAccent, alpha: 0.5 });
      }
    }

    // Show count badge on first station
    if (selectedStations.length > 0) {
      const first = selectedStations[0];
      const cx = first.pos.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = first.pos.y * CELL_SIZE + CELL_SIZE / 2;

      this.costText.text = `${selectedStations.length} stations`;
      this.costText.style.fill = THEME.hudAccent;
      this.costText.position.set(cx + 10, cy - 15);
      this.costText.visible = true;
    }
  }

  clear(): void {
    this.ghostGraphics.clear();
    this.costText.visible = false;
  }
}
