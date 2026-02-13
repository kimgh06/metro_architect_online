import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { THEME } from './theme';

interface FloatingText {
  text: Text;
  startY: number;
  age: number;
  maxAge: number;
}

const FLOAT_STYLE_PLUS = new TextStyle({
  fontFamily: 'monospace',
  fontSize: 13,
  fill: THEME.surplus,
  fontWeight: 'bold',
});

const FLOAT_STYLE_MINUS = new TextStyle({
  fontFamily: 'monospace',
  fontSize: 13,
  fill: THEME.deficit,
  fontWeight: 'bold',
});

export class AnimationManager {
  container: Container;
  private floatingTexts: FloatingText[] = [];
  private edgeWarning: Graphics;
  private edgeWarningAlpha = 0;

  constructor() {
    this.container = new Container();
    this.edgeWarning = new Graphics();
    this.container.addChild(this.edgeWarning);
  }

  /** Show a floating economy text (e.g., "+$120", "-$80") */
  showEconomyFloat(x: number, y: number, amount: number): void {
    const isPositive = amount >= 0;
    const style = isPositive ? FLOAT_STYLE_PLUS : FLOAT_STYLE_MINUS;
    const prefix = isPositive ? '+$' : '-$';
    const text = new Text({ text: `${prefix}${Math.abs(amount)}`, style });
    text.position.set(x, y);
    text.alpha = 1;
    this.container.addChild(text);
    this.floatingTexts.push({ text, startY: y, age: 0, maxAge: 60 });
  }

  /** Show pulse at position (for passenger processing) */
  showPulse(x: number, y: number): void {
    const g = new Graphics();
    g.circle(0, 0, 3);
    g.fill({ color: THEME.hudAccent, alpha: 0.8 });
    g.position.set(x, y);
    this.container.addChild(g);

    // Simple fade out over 20 frames
    let age = 0;
    const tick = () => {
      age++;
      g.alpha = 1 - age / 20;
      g.scale.set(1 + age * 0.05);
      if (age >= 20) {
        this.container.removeChild(g);
        g.destroy();
      }
    };
    // Store for update loop
    (g as any).__tick = tick;
  }

  /** Show edge warning when trust is low */
  showEdgeWarning(screenWidth: number, screenHeight: number, trustPermille: number): void {
    this.edgeWarning.clear();
    if (trustPermille > 100) {
      this.edgeWarningAlpha = Math.max(0, this.edgeWarningAlpha - 0.02);
    } else {
      this.edgeWarningAlpha = Math.min(0.3, this.edgeWarningAlpha + 0.02);
    }

    if (this.edgeWarningAlpha > 0.01) {
      // Subtle red vignette on edges
      this.edgeWarning.rect(0, 0, screenWidth, 4);
      this.edgeWarning.fill({ color: THEME.trustDanger, alpha: this.edgeWarningAlpha });
      this.edgeWarning.rect(0, screenHeight - 4, screenWidth, 4);
      this.edgeWarning.fill({ color: THEME.trustDanger, alpha: this.edgeWarningAlpha });
      this.edgeWarning.rect(0, 0, 4, screenHeight);
      this.edgeWarning.fill({ color: THEME.trustDanger, alpha: this.edgeWarningAlpha });
      this.edgeWarning.rect(screenWidth - 4, 0, 4, screenHeight);
      this.edgeWarning.fill({ color: THEME.trustDanger, alpha: this.edgeWarningAlpha });
    }
  }

  /** Update all animations (call each frame) */
  update(): void {
    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.age++;
      ft.text.y = ft.startY - ft.age * 0.5;
      ft.text.alpha = 1 - ft.age / ft.maxAge;

      if (ft.age >= ft.maxAge) {
        this.container.removeChild(ft.text);
        ft.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }

    // Update pulse graphics
    for (const child of this.container.children) {
      if ((child as any).__tick) {
        (child as any).__tick();
      }
    }
  }
}
