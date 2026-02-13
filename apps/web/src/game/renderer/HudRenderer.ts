import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import type { SimulationState } from '@metro/sim';
import { THEME } from './theme';

const LABEL_STYLE = new TextStyle({
  fontFamily: 'monospace',
  fontSize: 12,
  fill: THEME.hudText,
});

const VALUE_STYLE = new TextStyle({
  fontFamily: 'monospace',
  fontSize: 14,
  fill: THEME.hudAccent,
  fontWeight: 'bold',
});

const WARN_STYLE = new TextStyle({
  fontFamily: 'monospace',
  fontSize: 14,
  fill: THEME.deficit,
  fontWeight: 'bold',
});

export class HudRenderer {
  container: Container;
  private bg: Graphics;
  private fundsLabel: Text;
  private fundsValue: Text;
  private trustLabel: Text;
  private trustBar: Graphics;
  private profitLabel: Text;
  private profitValue: Text;
  private passengersLabel: Text;
  private passengersValue: Text;
  private tickLabel: Text;
  private tickValue: Text;

  constructor() {
    this.container = new Container();

    // Background panel
    this.bg = new Graphics();
    this.container.addChild(this.bg);

    // Funds
    this.fundsLabel = new Text({ text: 'FUNDS', style: LABEL_STYLE });
    this.fundsLabel.position.set(12, 10);
    this.fundsValue = new Text({ text: '0', style: VALUE_STYLE });
    this.fundsValue.position.set(12, 26);

    // Trust
    this.trustLabel = new Text({ text: 'TRUST', style: LABEL_STYLE });
    this.trustLabel.position.set(12, 52);
    this.trustBar = new Graphics();
    this.trustBar.position.set(12, 68);

    // Profit
    this.profitLabel = new Text({ text: 'PROFIT', style: LABEL_STYLE });
    this.profitLabel.position.set(12, 90);
    this.profitValue = new Text({ text: '0', style: VALUE_STYLE });
    this.profitValue.position.set(12, 106);

    // Passengers
    this.passengersLabel = new Text({ text: 'PASSENGERS', style: LABEL_STYLE });
    this.passengersLabel.position.set(12, 132);
    this.passengersValue = new Text({ text: '0', style: VALUE_STYLE });
    this.passengersValue.position.set(12, 148);

    // Tick
    this.tickLabel = new Text({ text: 'TICK', style: LABEL_STYLE });
    this.tickLabel.position.set(12, 174);
    this.tickValue = new Text({ text: '0', style: VALUE_STYLE });
    this.tickValue.position.set(12, 190);

    this.container.addChild(
      this.fundsLabel, this.fundsValue,
      this.trustLabel, this.trustBar,
      this.profitLabel, this.profitValue,
      this.passengersLabel, this.passengersValue,
      this.tickLabel, this.tickValue,
    );
  }

  render(state: SimulationState): void {
    // Background
    this.bg.clear();
    this.bg.roundRect(0, 0, 180, 220, 4);
    this.bg.fill({ color: THEME.hudBg, alpha: THEME.hudBgAlpha });
    this.bg.stroke({ width: 1, color: THEME.gridLineAccent });

    // Funds
    this.fundsValue.text = `$${state.economy.funds.toLocaleString()}`;
    this.fundsValue.style.fill = state.economy.funds >= 0 ? THEME.hudAccent : THEME.deficit;

    // Trust bar
    this.trustBar.clear();
    const barWidth = 156;
    const trustRatio = state.trust / 1000;
    const barColor = state.trust > 300 ? THEME.trustBar
      : state.trust > 100 ? THEME.trustWarning
      : THEME.trustDanger;

    // Background
    this.trustBar.roundRect(0, 0, barWidth, 10, 2);
    this.trustBar.fill({ color: THEME.gridLine });
    // Filled portion
    this.trustBar.roundRect(0, 0, Math.max(2, barWidth * trustRatio), 10, 2);
    this.trustBar.fill(barColor);

    // Profit
    const profitStr = state.economy.profit >= 0
      ? `+$${state.economy.profit.toLocaleString()}`
      : `-$${Math.abs(state.economy.profit).toLocaleString()}`;
    this.profitValue.text = profitStr;
    this.profitValue.style.fill = state.economy.profit >= 0 ? THEME.surplus : THEME.deficit;

    // Passengers
    this.passengersValue.text = state.totalProcessedPassengers.toLocaleString();

    // Tick
    this.tickValue.text = `${state.tick} / 5000`;
  }
}
