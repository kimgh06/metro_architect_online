import type { TickInput } from '../core/types';
export interface Replay {
    formatVersion: '1.0.0';
    seed: number;
    rulesetVersion: string;
    cityWidth: number;
    cityHeight: number;
    inputs: TickInput[];
    endTick: number;
    hmac: string;
}
export interface ReplayResult {
    valid: boolean;
    score: number;
    totalPassengers: number;
    endTick: number;
    gameOverReason: string | null;
    error?: string;
}
