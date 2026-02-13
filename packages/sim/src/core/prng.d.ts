export declare class PRNG {
    private state;
    constructor(seed: number);
    nextInt(): number;
    range(min: number, max: number): number;
    permille(): number;
    shuffle<T>(arr: T[]): T[];
    getState(): number;
}
