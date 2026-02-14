import type { SimulationState, Ruleset, ActionResult, TrainTier } from '../core/types';

export class TrainManager {
  /** Add a train to a line */
  static addTrain(state: SimulationState, lineId: string, tier: TrainTier, ruleset: Ruleset): ActionResult {
    const line = state.lines[lineId];
    if (!line) return { success: false, error: 'Line not found' };
    if (line.stationIds.length < 2) return { success: false, error: 'Line has no route' };

    // Debug: Check ruleset structure
    if (!ruleset.train || !ruleset.train.tiers) {
      return { success: false, error: `Ruleset missing train tiers (version: ${ruleset.version})` };
    }

    const tierConfig = ruleset.train.tiers[tier];
    if (!tierConfig) {
      return { success: false, error: `Invalid train tier: ${tier} (available: ${Object.keys(ruleset.train.tiers).join(', ')})` };
    }

    if (state.economy.funds < tierConfig.cost) {
      return { success: false, error: 'Insufficient funds' };
    }

    const id = `train_${state.nextTrainId}`;
    state.nextTrainId++;

    state.trains[id] = {
      id,
      lineId,
      tier,
      currentSegmentIndex: 0,
      progress: 0,
      direction: 1 as 1,
      passengers: 0,
      capacity: tierConfig.capacity,
      currentSpeed: 0,
      maxSpeed: tierConfig.maxSpeed,
      acceleration: tierConfig.acceleration,
      deceleration: tierConfig.deceleration,
      dwellTicksRemaining: 0 as 0,
    };

    line.trainCount++;
    state.economy.funds -= tierConfig.cost;

    return { success: true };
  }

  /** Remove a train from a line */
  static removeTrain(state: SimulationState, lineId: string): ActionResult {
    const line = state.lines[lineId];
    if (!line) return { success: false, error: 'Line not found' };
    if (line.trainCount <= 0) return { success: false, error: 'No trains on this line' };

    // Remove the last train on this line
    const trainIds = Object.keys(state.trains).filter(
      (id) => state.trains[id].lineId === lineId,
    );
    if (trainIds.length === 0) return { success: false, error: 'No trains found' };

    const removeId = trainIds[trainIds.length - 1];
    delete state.trains[removeId];
    line.trainCount--;

    return { success: true };
  }

  /** Move all trains one tick. Returns number of passengers processed. */
  static tickTrains(state: SimulationState, ruleset: Ruleset): number {
    let processed = 0;

    for (const train of Object.values(state.trains)) {
      const line = state.lines[train.lineId];
      if (!line || line.stationIds.length < 2) continue;

      const maxSegments = line.stationIds.length - 1;
      const tier = train.tier || 'local';
      const tierConfig = ruleset.train.tiers[tier];

      // 1. Handle station dwell (passengers boarding/alighting)
      if (train.dwellTicksRemaining > 0) {
        train.dwellTicksRemaining--;
        continue; // Don't move while dwelling
      }

      // 2. Calculate distance to next station
      const nextStationDist = 1000 - train.progress;

      // 3. Determine acceleration state
      // Braking distance = currentSpeed² / (2 * deceleration)
      const brakingDist = Math.trunc((train.currentSpeed * train.currentSpeed) / (2 * tierConfig.deceleration));

      if (nextStationDist <= brakingDist) {
        // Decelerate for station approach
        train.currentSpeed = Math.max(0, train.currentSpeed - tierConfig.deceleration);
      } else if (train.currentSpeed < tierConfig.maxSpeed) {
        // Accelerate to max speed
        train.currentSpeed = Math.min(tierConfig.maxSpeed, train.currentSpeed + tierConfig.acceleration);
      }
      // else: cruise at max speed

      // 4. Move train
      train.progress += train.currentSpeed;

      // 5. Station arrival
      if (train.progress >= 1000) {
        train.progress = 0;
        train.currentSpeed = 0; // Stop at station

        // Get current destination station
        const nextIdx = train.direction === 1
          ? train.currentSegmentIndex + 1
          : train.currentSegmentIndex;
        const stationId = line.stationIds[nextIdx];
        const station = state.stations[stationId];

        if (station) {
          // Check if this is a terminal station (route endpoint)
          const isTerminalStation =
            (train.direction === 1 && train.currentSegmentIndex === maxSegments - 1) ||
            (train.direction === -1 && train.currentSegmentIndex === 0);

          // Unload passengers: 100% at terminals, 30% at intermediate stations
          const unloadRatio = isTerminalStation ? 1000 : 300; // permille
          const unloaded = Math.trunc(train.passengers * unloadRatio / 1000);
          processed += unloaded;
          line.turnProcessedPassengers += unloaded; // Track per-line
          train.passengers = Math.max(0, train.passengers - unloaded);

          // Board passengers
          const available = Math.min(
            station.waitingPassengers,
            train.capacity - train.passengers,
          );
          train.passengers += available;
          station.waitingPassengers -= available;

          // Calculate dwell time based on passenger activity
          const totalPassengerActivity = unloaded + available;
          train.dwellTicksRemaining = Math.max(
            ruleset.train.minDwellTicks,
            Math.ceil(totalPassengerActivity * ruleset.train.dwellTicksPerPassenger),
          );
        }

        // Move to next segment
        if (train.direction === 1) {
          train.currentSegmentIndex++;
          if (train.currentSegmentIndex >= maxSegments) {
            train.currentSegmentIndex = maxSegments - 1;
            train.direction = -1;
          }
        } else {
          train.currentSegmentIndex--;
          if (train.currentSegmentIndex < 0) {
            train.currentSegmentIndex = 0;
            train.direction = 1;
          }
        }
      }
    }

    return processed;
  }

  /** Count total trains */
  static totalTrains(state: SimulationState): number {
    return Object.keys(state.trains).length;
  }
}
