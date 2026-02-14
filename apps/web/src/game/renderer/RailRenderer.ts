import { Container, Graphics } from 'pixi.js';
import type { SimulationState } from '@metro/sim';
import { THEME, CELL_SIZE, TRACK_WIDTH } from './theme';

export class RailRenderer {
  container: Container;
  private trackGraphics: Graphics;
  private stationGraphics: Graphics;
  private trainGraphics: Graphics;

  constructor() {
    this.container = new Container();
    this.trackGraphics = new Graphics();
    this.stationGraphics = new Graphics();
    this.trainGraphics = new Graphics();
    this.container.addChild(this.trackGraphics);
    this.container.addChild(this.stationGraphics);
    this.container.addChild(this.trainGraphics);
  }

  render(state: SimulationState): void {
    this.renderTracks(state);
    this.renderStations(state);
    this.renderTrains(state);
  }

  private renderTracks(state: SimulationState): void {
    this.trackGraphics.clear();

    for (const track of Object.values(state.tracks)) {
      const x1 = track.from.x * CELL_SIZE + CELL_SIZE / 2;
      const y1 = track.from.y * CELL_SIZE + CELL_SIZE / 2;
      const x2 = track.to.x * CELL_SIZE + CELL_SIZE / 2;
      const y2 = track.to.y * CELL_SIZE + CELL_SIZE / 2;

      // Track glow (wider, more transparent)
      this.trackGraphics.moveTo(x1, y1);
      this.trackGraphics.lineTo(x2, y2);
      this.trackGraphics.stroke({ width: TRACK_WIDTH + 4, color: THEME.track, alpha: 0.15 });

      // Main track line
      this.trackGraphics.moveTo(x1, y1);
      this.trackGraphics.lineTo(x2, y2);
      this.trackGraphics.stroke({ width: TRACK_WIDTH, color: THEME.track, alpha: 0.9 });
    }
  }

  private renderStations(state: SimulationState): void {
    this.stationGraphics.clear();

    for (const station of Object.values(state.stations)) {
      const cx = station.pos.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = station.pos.y * CELL_SIZE + CELL_SIZE / 2;
      const r = THEME.stationRadius;

      // Station glow
      this.stationGraphics.circle(cx, cy, r + 4);
      this.stationGraphics.fill({ color: THEME.stationGlow, alpha: 0.2 });

      // Station body
      this.stationGraphics.circle(cx, cy, r);
      this.stationGraphics.fill(THEME.station);

      // Station inner dot
      this.stationGraphics.circle(cx, cy, r - 3);
      this.stationGraphics.fill(THEME.bg);

      // Congestion indicator
      if (station.waitingPassengers > 0) {
        const ratio = Math.min(1, station.waitingPassengers / station.capacity);
        const indicatorR = r + 2 + ratio * 6;
        const indicatorColor = ratio > 0.7 ? THEME.deficit : THEME.trustWarning;
        this.stationGraphics.circle(cx, cy, indicatorR);
        this.stationGraphics.stroke({ width: 1, color: indicatorColor, alpha: ratio * 0.6 });
      }
    }
  }

  private renderTrains(state: SimulationState): void {
    this.trainGraphics.clear();

    for (const train of Object.values(state.trains)) {
      const line = state.lines[train.lineId];
      if (!line || line.stationIds.length < 2) continue;

      // Determine current position between two stations
      const segIdx = Math.min(train.currentSegmentIndex, line.stationIds.length - 2);
      const fromStation = state.stations[line.stationIds[segIdx]];
      const toStation = state.stations[line.stationIds[segIdx + 1]];
      if (!fromStation || !toStation) continue;

      const t = train.progress / 1000;
      const actualFrom = train.direction === 1 ? fromStation : toStation;
      const actualTo = train.direction === 1 ? toStation : fromStation;

      const cx = (actualFrom.pos.x + (actualTo.pos.x - actualFrom.pos.x) * t) * CELL_SIZE + CELL_SIZE / 2;
      const cy = (actualFrom.pos.y + (actualTo.pos.y - actualFrom.pos.y) * t) * CELL_SIZE + CELL_SIZE / 2;

      // Tier-based rendering (fallback to 'local' for backward compatibility)
      const tier = train.tier || 'local';
      const tierColor = THEME.tierColors[tier];
      const trainSize = tier === 'bullet' ? 5 : tier === 'express' ? 4.5 : 4;
      const speedRatio = train.maxSpeed > 0 ? train.currentSpeed / train.maxSpeed : 0;
      const glowAlpha = 0.2 + speedRatio * 0.3;

      // Train glow (speed-based intensity)
      this.trainGraphics.circle(cx, cy, trainSize * 1.5);
      this.trainGraphics.fill({ color: tierColor, alpha: glowAlpha });

      // Train body (tier color)
      this.trainGraphics.circle(cx, cy, trainSize);
      this.trainGraphics.fill({ color: tierColor, alpha: 1 });

      // Passenger fill indicator (inner circle)
      const fillRatio = train.capacity > 0 ? train.passengers / train.capacity : 0;
      if (fillRatio > 0) {
        this.trainGraphics.circle(cx, cy, trainSize * 0.6);
        this.trainGraphics.fill({ color: 0xffffff, alpha: fillRatio * 0.8 });
      }
    }
  }
}
