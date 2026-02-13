import type { Ruleset } from './types';
import defaultRuleset from './ruleset.json';

export function loadRuleset(): Ruleset {
  return defaultRuleset as Ruleset;
}

/** Manhattan distance between two grid positions, scaled by 100 */
export function gridDistance(x1: number, y1: number, x2: number, y2: number): number {
  return (Math.abs(x2 - x1) + Math.abs(y2 - y1)) * 100;
}

/** Euclidean distance between two grid positions, scaled by 100, integer */
export function euclideanDistance(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.trunc(Math.sqrt(dx * dx + dy * dy) * 100);
}
