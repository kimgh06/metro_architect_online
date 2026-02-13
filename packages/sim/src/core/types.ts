// === Grid / Coordinates ===
export interface GridPos {
  x: number;
  y: number;
}

export type ZoneType = 'R' | 'C' | 'I' | 'empty';

export interface Cell {
  pos: GridPos;
  zone: ZoneType;
  population: number; // integer, units of 100
  demandGenRate: number; // integer, permille (per 1000) per tick
}

// === Railway ===
export interface Station {
  id: string;
  pos: GridPos;
  name: string;
  capacity: number; // max waiting passengers
  waitingPassengers: number;
}

export interface Track {
  id: string;
  from: GridPos;
  to: GridPos;
  length: number; // integer, cell units * 100 (avoid decimals)
}

export interface Line {
  id: string;
  name: string;
  color: string;
  stationIds: string[]; // ordered stops
  trackIds: string[]; // tracks used
  trainCount: number;
}

export interface Train {
  id: string;
  lineId: string;
  currentSegmentIndex: number; // index in line's stationIds (which segment)
  progress: number; // 0~1000 (permille) along current segment
  direction: 1 | -1;
  passengers: number;
  capacity: number;
}

// === Demand ===
export interface ODPair {
  originStationId: string;
  destStationId: string;
  count: number; // passengers wanting to travel (integer)
}

export interface Passenger {
  originStationId: string;
  destStationId: string;
  waitingSince: number; // tick when they arrived
}

// === Economy ===
export interface EconomyState {
  funds: number; // integer
  revenue: number; // this turn's revenue
  maintenance: number; // this turn's maintenance
  profit: number; // revenue - maintenance
  consecutiveDeficitTurns: number;
  consecutiveSurplusTurns: number;
  maxConsecutiveSurplus: number;
}

// === Simulation State ===
export interface SimulationState {
  tick: number;
  seed: number;
  rulesetVersion: string;
  city: Cell[][]; // [y][x] grid
  cityWidth: number;
  cityHeight: number;
  stations: Record<string, Station>;
  tracks: Record<string, Track>;
  lines: Record<string, Line>;
  trains: Record<string, Train>;
  economy: EconomyState;
  trust: number; // 0~1000 (permille)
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

// === Player Actions ===
export type PlayerAction =
  | { type: 'BUILD_TRACK'; from: GridPos; to: GridPos }
  | { type: 'BUILD_STATION'; pos: GridPos }
  | { type: 'REMOVE_TRACK'; trackId: string }
  | { type: 'REMOVE_STATION'; stationId: string }
  | { type: 'CREATE_LINE'; stationIds: string[]; name: string; color: string }
  | { type: 'MODIFY_LINE'; lineId: string; stationIds: string[] }
  | { type: 'ADD_TRAIN'; lineId: string }
  | { type: 'REMOVE_TRAIN'; lineId: string };

export interface TickInput {
  tick: number;
  actions: PlayerAction[];
}

// === Action Result ===
export interface ActionResult {
  success: boolean;
  error?: string;
}

// === Ruleset ===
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
