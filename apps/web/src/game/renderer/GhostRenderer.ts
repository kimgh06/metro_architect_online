import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import type { GridPos, Ruleset } from '@metro/sim';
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

  clear(): void {
    this.ghostGraphics.clear();
    this.costText.visible = false;
  }
}
