import type { Cell } from '../core/types';
export interface ODEntry {
    originX: number;
    originY: number;
    destX: number;
    destY: number;
    weight: number;
}
export declare class ODMatrix {
    entries: ODEntry[];
    static build(city: Cell[][]): ODMatrix;
    totalWeight(): number;
}
