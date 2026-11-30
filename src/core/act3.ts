import type { GameConfig } from '../config';
import { clamp, lerp } from './geometry';
import type { Act3Outcome, RoommateBond } from './types';

export interface Act3State {
  doorElapsed: number;
  doorOpenFraction: number; // 1 -> 0 visually narrowing slit
  doorClosed: boolean;
  roommateState: 'waiting' | 'helped' | 'rejected';
  bond: RoommateBond;
  outcome: Act3Outcome;
  missPauseTimer: number;
  settlementText: string | null;
  // D-017: 4-second Cold White Interior sequence (reject -> entered door)
  coldRoomActive: boolean;
  coldRoomTimer: number;
  coldRoomStartPower: number;
  coldRoomDoorSlitFraction: number; // 0.35 -> 0 during first 0.5s (glimpse roommate leaving!)
  coldRoomRoommateVisible: boolean;
  coldRoomBeamProgress: number; // indifferent red beam sweeping across protagonist
  readyForAct4: boolean;
}

export function createAct3State(): Act3State {
  return {
    doorElapsed: 0,
    doorOpenFraction: 1,
    doorClosed: false,
    roommateState: 'waiting',
    bond: 'bond_warm',
    outcome: 'pending',
    missPauseTimer: 0,
    settlementText: null,
    coldRoomActive: false,
    coldRoomTimer: 0,
    coldRoomStartPower: 0.7,
    coldRoomDoorSlitFraction: 0.38,
    coldRoomRoommateVisible: true,
    coldRoomBeamProgress: 0,
    readyForAct4: false,
  };
}

/**
 * Only-down light loss rule entering Act 4 (D-003, D-017):
 * Ensures light_power never jumps UP if it was already below ACT3_LOSS_TARGET_POWER (0.20).
 */
export function applyAct3OnlyDownLightCap(currentLightPower: number, config: GameConfig): number {
  return Math.max(config.LIGHT_MIN_POWER, Math.min(currentLightPower, config.ACT3_LOSS_TARGET_POWER));
}

export interface Act3StepResult {
  doorJustClosed: boolean;
  showSettlementText: string | null;
  updatedLightPower: number | null;
  enterColdRoom: boolean;
  transitionToAct4: boolean;
}

export function markAct3Helped(state: Act3State): void {
  state.roommateState = 'helped';
  state.bond = 'bond_warm';
}

export function markAct3Rejected(state: Act3State): void {
  state.roommateState = 'rejected';
  state.bond = 'bond_cooled';
}

/**
 * Called when the player reaches/bursts the Act 3 opportunity door.
 * Includes player-favoring ACT3_DOOR_GRACE_WINDOW (0.15s) right at closure.
 */
export function attemptEnterAct3Door(
  state: Act3State,
  currentLightPower: number,
  config: GameConfig
): { entered: boolean; outcome: Act3Outcome } {
  if (state.outcome !== 'pending') {
    return { entered: false, outcome: state.outcome };
  }

  const withinWindow = state.doorElapsed <= config.ACT3_DOOR_WINDOW + config.ACT3_DOOR_GRACE_WINDOW;
  if (withinWindow && state.roommateState === 'rejected') {
    state.outcome = 'rejected_entered';
    state.coldRoomActive = true;
    state.coldRoomTimer = 0;
    state.coldRoomStartPower = currentLightPower;
    state.coldRoomDoorSlitFraction = 0.38;
    state.coldRoomRoommateVisible = true;
    return { entered: true, outcome: 'rejected_entered' };
  }

  // Arrived after closure
  state.doorClosed = true;
  state.doorOpenFraction = 0;
  if (state.roommateState === 'rejected') {
    state.outcome = 'rejected_missed';
  } else {
    state.outcome = 'helped_missed';
  }
  state.missPauseTimer = 0;
  return { entered: false, outcome: state.outcome };
}

export function stepAct3(
  state: Act3State,
  dt: number,
  currentLightPower: number,
  playerNearClosedDoor: boolean,
  config: GameConfig
): Act3StepResult {
  const result: Act3StepResult = {
    doorJustClosed: false,
    showSettlementText: null,
    updatedLightPower: null,
    enterColdRoom: false,
    transitionToAct4: false,
  };

  // Path 2: D-017 4-second cold white room self-shrinking light sequence
  if (state.coldRoomActive) {
    state.coldRoomTimer += dt;
    const t = clamp(state.coldRoomTimer / config.ACT3_COLD_ROOM_DURATION, 0, 1);

    // First 0.55s: door closes behind player, revealing roommate walking away through shrinking slit
    const slitT = clamp(state.coldRoomTimer / 0.55, 0, 1);
    state.coldRoomDoorSlitFraction = lerp(0.38, 0, slitT);
    state.coldRoomRoommateVisible = state.coldRoomTimer <= 0.65;

    // 0.7s -> 3.0s: indifferent red beam slowly sweeps across protagonist in stark cold room
    state.coldRoomBeamProgress = clamp((state.coldRoomTimer - 0.65) / 2.4, 0, 1);

    // 1.0s -> 3.7s: protagonist's chest warm light shrinks inch-by-inch down to min(start, 0.20)
    const shrinkT = clamp((state.coldRoomTimer - 0.9) / (config.ACT3_COLD_ROOM_DURATION - 1.2), 0, 1);
    const targetPower = applyAct3OnlyDownLightCap(state.coldRoomStartPower, config);
    result.updatedLightPower = lerp(state.coldRoomStartPower, targetPower, shrinkT * shrinkT * (3 - 2 * shrinkT));

    if (t >= 1) {
      state.readyForAct4 = true;
      result.updatedLightPower = targetPower;
      result.transitionToAct4 = true;
    }
    return result;
  }

  // Advance narrowing opportunity door timer while pending
  if (state.outcome === 'pending') {
    const wasClosed = state.doorClosed;
    state.doorElapsed += dt;
    state.doorOpenFraction = clamp(1 - state.doorElapsed / config.ACT3_DOOR_WINDOW, 0, 1);

    if (state.doorElapsed > config.ACT3_DOOR_WINDOW + config.ACT3_DOOR_GRACE_WINDOW) {
      state.doorClosed = true;
      if (!wasClosed) {
        result.doorJustClosed = true;
      }
      // Once closed AND (player reached near door OR 5s elapsed after closure), settle gracefully
      if (playerNearClosedDoor || state.doorElapsed > config.ACT3_DOOR_WINDOW + 5.5) {
        state.outcome = state.roommateState === 'rejected' ? 'rejected_missed' : 'helped_missed';
        state.missPauseTimer = 0;
      }
    }
    return result;
  }

  // Path 1 (helped_missed) or Path 3 (rejected_missed): 1.5s quiet pause -> honest single-line fade
  if (state.outcome === 'helped_missed' || state.outcome === 'rejected_missed') {
    state.missPauseTimer += dt;
    if (state.missPauseTimer >= config.ACT3_MISS_PAUSE_DURATION && state.settlementText === null) {
      state.settlementText =
        state.outcome === 'helped_missed'
          ? '你没有得罪任何人。平安通过。'
          : '你推开了他，也没赶上门。';
      result.showSettlementText = state.settlementText;
      result.updatedLightPower = applyAct3OnlyDownLightCap(currentLightPower, config);
    }

    if (state.missPauseTimer >= config.ACT3_MISS_PAUSE_DURATION + 3.6) {
      state.readyForAct4 = true;
      result.updatedLightPower = applyAct3OnlyDownLightCap(currentLightPower, config);
      result.transitionToAct4 = true;
    }
  }

  return result;
}
