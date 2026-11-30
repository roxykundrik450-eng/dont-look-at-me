import type { GameConfig } from '../config';
import type { HiddenCracksLedger } from './cracks';
import { clamp } from './geometry';
import type { CrackEntry, FinaleDoorMode, FinalePhase } from './types';

export interface Act4FinaleState {
  phase: FinalePhase;
  displayClockSec: number; // starts 300 (05:00), jumps to 200 (03:20), 100 (01:40), 20 (00:20)
  failAttempts: number; // requires FINAL_FAIL_ATTEMPTS (2) before unlocking finale gate
  gateUnlocked: boolean;
  clockHoldTimer: number; // soft hold at 00:01 when player hesitates
  doorInhalePulse: number; // subtle expectant pulse at 00:01 without big text
  revealTimer: number;
  revealedCrackIndices: number[]; // progressively lit indices in sync with D-018 audio
  revealSchedule: Array<{ index: number; time: number; entry: CrackEntry }>;
  doorMode: FinaleDoorMode;
  doorOpenProgress: number; // 0 -> 1 animation during opening_door
  openTimer: number;
  epilogueIdleTimer: number;
  epilogueSpontaneousPressed: boolean;
  epilogueCutBlack: boolean;
  epilogueFadeAlpha: number; // 0 -> 1 smooth fade on 15s idle or instant 1 on 'ka'
  creditsTimer: number;
}

export function createAct4FinaleState(): Act4FinaleState {
  return {
    phase: 'stage1',
    displayClockSec: 300,
    failAttempts: 0,
    gateUnlocked: false,
    clockHoldTimer: 0,
    doorInhalePulse: 0,
    revealTimer: 0,
    revealedCrackIndices: [],
    revealSchedule: [],
    doorMode: 'closed',
    doorOpenProgress: 0,
    openTimer: 0,
    epilogueIdleTimer: 0,
    epilogueSpontaneousPressed: false,
    epilogueCutBlack: false,
    epilogueFadeAlpha: 0,
    creditsTimer: 0,
  };
}

export function formatArenaClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export interface FinaleAttemptResult {
  action: 'fail_knock_1' | 'fail_knock_2' | 'trigger_reveal' | 'ignored';
  crackAdded: boolean;
}

/**
 * Triggered when player presses Light at the Act 4 final door.
 * Enforces D-010/hidden-cracks gate: MUST complete 2 failed knocks before finale unlocks!
 */
export function handleFinalDoorAttempt(
  state: Act4FinaleState,
  ledger: HiddenCracksLedger,
  config: GameConfig
): FinaleAttemptResult {
  if (state.phase === 'stage1') {
    const commit = ledger.commitAttempt('act4_try_1', 'failed');
    state.failAttempts = 1;
    state.phase = 'stage2';
    // Compress clock cleanly into Stage 2 (03:20)
    state.displayClockSec = Math.min(state.displayClockSec, 200);
    return { action: 'fail_knock_1', crackAdded: commit.added };
  }

  if (state.phase === 'stage2') {
    const commit = ledger.commitAttempt('act4_try_2', 'failed');
    state.failAttempts = 2;
    state.gateUnlocked = state.failAttempts >= config.FINAL_FAIL_ATTEMPTS;
    state.phase = 'final_window';
    // Jump anxiously into the final 20 seconds (00:20)
    state.displayClockSec = 20;
    return { action: 'fail_knock_2', crackAdded: commit.added };
  }

  if (state.phase === 'final_window' && state.gateUnlocked) {
    startFinaleReveal(state, ledger, config);
    return { action: 'trigger_reveal', crackAdded: false };
  }

  return { action: 'ignored', crackAdded: false };
}

export function startFinaleReveal(
  state: Act4FinaleState,
  ledger: HiddenCracksLedger,
  config: GameConfig
): void {
  state.phase = 'revealing_cracks';
  state.revealTimer = 0;
  state.revealedCrackIndices = [];
  state.revealSchedule = ledger.buildRevealSchedule(config);
  state.doorMode = ledger.resolveFinaleDoorMode(config);
  state.doorOpenProgress = 0;
  state.openTimer = 0;
}

export interface FinaleStepEvents {
  newlyLitCracks: Array<{ index: number; entry: CrackEntry }>;
  doorOpenStarted: FinaleDoorMode | null;
  playerControlRestored: boolean;
  epilogueCrispCrackCut: boolean;
  enterCredits: boolean;
}

export function stepAct4Finale(
  state: Act4FinaleState,
  dt: number,
  playerCrossedDoor: boolean,
  epilogueLightPressed: boolean,
  config: GameConfig
): FinaleStepEvents {
  const events: FinaleStepEvents = {
    newlyLitCracks: [],
    doorOpenStarted: null,
    playerControlRestored: false,
    epilogueCrispCrackCut: false,
    enterCredits: false,
  };

  if (state.phase === 'stage1') {
    // Gentle countdown down to 03:20 floor until player attempts knock 1
    state.displayClockSec = Math.max(202, state.displayClockSec - dt * 1.4);
  } else if (state.phase === 'stage2') {
    // Countdown toward 01:40 floor until player attempts knock 2
    state.displayClockSec = Math.max(102, state.displayClockSec - dt * 1.5);
  } else if (state.phase === 'final_window') {
    if (state.displayClockSec > 1) {
      state.displayClockSec = Math.max(1, state.displayClockSec - dt);
    } else {
      // Soft hold at 00:01 with subtle expectant door inhale pulse (hidden-cracks Edge Case)
      state.clockHoldTimer += dt;
      state.doorInhalePulse = 0.5 + 0.5 * Math.sin(state.clockHoldTimer * 2.4);
      if (state.clockHoldTimer >= 15) {
        state.phase = 'stopped_outside';
        state.creditsTimer = 0;
      }
    }
  } else if (state.phase === 'revealing_cracks') {
    const prev = state.revealTimer;
    state.revealTimer += dt;
    for (const item of state.revealSchedule) {
      if (item.time >= prev && item.time < state.revealTimer) {
        if (!state.revealedCrackIndices.includes(item.index)) {
          state.revealedCrackIndices.push(item.index);
          events.newlyLitCracks.push({ index: item.index, entry: item.entry });
        }
      }
    }
    if (state.revealTimer >= config.FINAL_REVEAL_TOTAL_CHIME_SEC) {
      // Guarantee every scheduled crack is lit before opening
      for (const item of state.revealSchedule) {
        if (!state.revealedCrackIndices.includes(item.index)) {
          state.revealedCrackIndices.push(item.index);
          events.newlyLitCracks.push({ index: item.index, entry: item.entry });
        }
      }
      state.phase = 'opening_door';
      state.openTimer = 0;
      events.doorOpenStarted = state.doorMode;
    }
  } else if (state.phase === 'opening_door') {
    state.openTimer += dt;
    const t = clamp(state.openTimer / config.DOOR_OPEN_AUDIO_SEC, 0, 1);
    // Ease out cubic so latch pops first, then door swings open with physical weight
    state.doorOpenProgress = 1 - Math.pow(1 - t, 3);
    if (t >= 1) {
      state.phase = 'walking_through';
      events.playerControlRestored = true;
    }
  } else if (state.phase === 'walking_through') {
    if (playerCrossedDoor) {
      state.phase = 'epilogue_corridor';
      state.epilogueIdleTimer = 0;
      state.epilogueFadeAlpha = 0;
    }
  } else if (state.phase === 'epilogue_corridor') {
    // D-013: Zero prompt extended corridor
    if (epilogueLightPressed && !state.epilogueSpontaneousPressed) {
      state.epilogueSpontaneousPressed = true;
      state.epilogueCutBlack = true;
      state.epilogueFadeAlpha = 1;
      state.phase = 'credits';
      state.creditsTimer = 0;
      events.epilogueCrispCrackCut = true;
      events.enterCredits = true;
      return events;
    }

    state.epilogueIdleTimer += dt;
    // Fade gently over the last 3.5s of the 15s idle window
    if (state.epilogueIdleTimer >= config.EPILOGUE_IDLE_FADE_SEC - 3.5) {
      const ft = clamp(
        (state.epilogueIdleTimer - (config.EPILOGUE_IDLE_FADE_SEC - 3.5)) / 3.5,
        0,
        1
      );
      state.epilogueFadeAlpha = ft;
    }
    if (state.epilogueIdleTimer >= config.EPILOGUE_IDLE_FADE_SEC) {
      state.epilogueFadeAlpha = 1;
      state.phase = 'credits';
      state.creditsTimer = 0;
      events.enterCredits = true;
    }
  } else if (state.phase === 'stopped_outside') {
    state.creditsTimer += dt;
    state.epilogueFadeAlpha = clamp(state.creditsTimer / 2.5, 0, 1);
    if (state.creditsTimer >= 4.2) {
      state.phase = 'credits';
      state.creditsTimer = 0;
      events.enterCredits = true;
    }
  } else if (state.phase === 'credits') {
    state.creditsTimer += dt;
  }

  return events;
}
