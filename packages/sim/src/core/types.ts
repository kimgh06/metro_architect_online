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
  // Per-line metrics (v1.1.0)
  turnProcessedPassengers: number; // passengers alighted this turn
  turnRevenue: number; // revenue from this line this turn
}

export type TrainTier = 'local' | 'express' | 'bullet';

export interface Train {
  id: string;
  lineId: string;
  currentSegmentIndex: number; // index in line's stationIds (which segment)
  progress: number; // 0~1000 (permille) along current segment
  direction: 1 | -1;
  passengers: number;
  capacity: number;
  // Acceleration system (v1.1.0)
  tier: TrainTier;
  currentSpeed: number; // current velocity (0~maxSpeed, units/tick)
  maxSpeed: number; // maximum speed for this tier (from ruleset)
  acceleration: number; // acceleration rate (units/tick²)
  deceleration: number; // deceleration rate (units/tick²)
  dwellTicksRemaining: number; // ticks remaining at station (0 = moving)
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
  city: Cell[][]; // [y][x] grid (for storage/iteration)
  cityMap: Record<string, Cell>; // coordinate lookup: key = "x,y"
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
  | { type: 'RENAME_STATION'; stationId: string; newName: string }
  | { type: 'CREATE_LINE'; stationIds: string[]; name: string; color: string }
  | { type: 'MODIFY_LINE'; lineId: string; stationIds: string[]; name?: string; color?: string }
  | { type: 'DELETE_LINE'; lineId: string }
  | { type: 'ADD_TRAIN'; lineId: string; tier: TrainTier }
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
    morningPeakStart: number;
    morningPeakEnd: number;
    eveningPeakStart: number;
    eveningPeakEnd: number;
    congestionThreshold: number;
    congestionDemandPenalty: number;
    trustMultiplierMin: number;
    trustMultiplierMax: number;
  };
  train: {
    // DEPRECATED: Use tier-specific values instead
    defaultCapacity: number;
    speedPerTick: number;
    boardingTimePerPassenger: number;
    // Train tiers (v1.1.0)
    tiers: {
      local: TrainTierConfig;
      express: TrainTierConfig;
      bullet: TrainTierConfig;
    };
    minDwellTicks: number; // minimum station dwell time
    dwellTicksPerPassenger: number; // additional dwell per passenger activity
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
  maxTurns: number; // game ends after this many turns
  maxTicks?: number; // DEPRECATED: Auto-calculated as maxTurns * ticksPerTurn
  heatmapUpdateInterval: number;
}

export interface TrainTierConfig {
  cost: number;
  maintenance: number;
  capacity: number;
  maxSpeed: number;
  acceleration: number;
  deceleration: number;
}
