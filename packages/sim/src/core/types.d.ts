export interface GridPos {
    x: number;
    y: number;
}
export type ZoneType = 'R' | 'C' | 'I' | 'empty';
export interface Cell {
    pos: GridPos;
    zone: ZoneType;
    population: number;
    demandGenRate: number;
}
export interface Station {
    id: string;
    pos: GridPos;
    name: string;
    capacity: number;
    waitingPassengers: number;
}
export interface Track {
    id: string;
    from: GridPos;
    to: GridPos;
    length: number;
}
export interface Line {
    id: string;
    name: string;
    color: string;
    stationIds: string[];
    trackIds: string[];
    trainCount: number;
}
export interface Train {
    id: string;
    lineId: string;
    currentSegmentIndex: number;
    progress: number;
    direction: 1 | -1;
    passengers: number;
    capacity: number;
}
export interface ODPair {
    originStationId: string;
    destStationId: string;
    count: number;
}
export interface Passenger {
    originStationId: string;
    destStationId: string;
    waitingSince: number;
}
export interface EconomyState {
    funds: number;
    revenue: number;
    maintenance: number;
    profit: number;
    consecutiveDeficitTurns: number;
    consecutiveSurplusTurns: number;
    maxConsecutiveSurplus: number;
}
export interface SimulationState {
    tick: number;
    seed: number;
    rulesetVersion: string;
    city: Cell[][];
    cityWidth: number;
    cityHeight: number;
    stations: Record<string, Station>;
    tracks: Record<string, Track>;
    lines: Record<string, Line>;
    trains: Record<string, Train>;
    economy: EconomyState;
    trust: number;
    totalProcessedPassengers: number;
    turnProcessedPassengers: number;
    punctualitySum: number;
    punctualityCount: number;
    congestionSum: number;
    congestionCount: number;
    gameOver: boolean;
    gameOverReason: string | null;
    nextStationId: number;
    nextTrackId: number;
    nextLineId: number;
    nextTrainId: number;
}
export type PlayerAction = {
    type: 'BUILD_TRACK';
    from: GridPos;
    to: GridPos;
} | {
    type: 'BUILD_STATION';
    pos: GridPos;
} | {
    type: 'REMOVE_TRACK';
    trackId: string;
} | {
    type: 'REMOVE_STATION';
    stationId: string;
} | {
    type: 'CREATE_LINE';
    stationIds: string[];
    name: string;
    color: string;
} | {
    type: 'MODIFY_LINE';
    lineId: string;
    stationIds: string[];
} | {
    type: 'ADD_TRAIN';
    lineId: string;
} | {
    type: 'REMOVE_TRAIN';
    lineId: string;
};
export interface TickInput {
    tick: number;
    actions: PlayerAction[];
}
export interface ActionResult {
    success: boolean;
    error?: string;
}
export interface Ruleset {
    version: string;
    city: {
        defaultWidth: number;
        defaultHeight: number;
        residentialRatio: number;
        commercialRatio: number;
        industrialRatio: number;
    };
    economy: {
        initialFunds: number;
        railBuildCostPerUnit: number;
        stationCost: number;
        trainCost: number;
        railMaintenancePerUnit: number;
        trainMaintenance: number;
        farePerPassenger: number;
        maintenanceInterval: number;
    };
    trust: {
        initial: number;
        max: number;
        deficitDecay: number;
        surplusRecovery: number;
        bankruptcyThreshold: number;
        bankruptcyTurnsToLose: number;
    };
    demand: {
        baseGenerationRate: number;
        peakMultiplier: number;
        decayRate: number;
    };
    train: {
        defaultCapacity: number;
        speedPerTick: number;
        boardingTimePerPassenger: number;
    };
    station: {
        defaultCapacity: number;
        overflowPenalty: number;
    };
    scoring: {
        passengerWeight: number;
        punctualityWeight: number;
        surplusStreakWeight: number;
        congestionPenalty: number;
    };
    ticksPerTurn: number;
    maxTicks: number;
    heatmapUpdateInterval: number;
}
