import type { GameConfig } from '../config';
import type {
  CrackEntry,
  CrackEventId,
  FinaleDoorMode,
  SceneEchoTag,
} from './types';

/**
 * Canonical mapping from each of the 9 named crack event_ids to its original scene echo tag
 * (D-010, D-018). Guaranteed 4 + Optional 5 = 9 max total.
 */
export const EVENT_ECHO_MAP: Readonly<Record<CrackEventId, SceneEchoTag>> = Object.freeze({
  act1_opt: 'act1_classroom',
  act1_call: 'act1_classroom',
  act2_opt: 'act2_party',
  act2_party: 'act2_party',
  act3_reject: 'act3_corridor',
  act3_door: 'act3_corridor',
  act4_ta: 'act3_corridor', // Quiet corridor footsteps echo for TA farewell
  act4_try_1: 'act4_arena',
  act4_try_2: 'act4_arena',
});

export const GUARANTEED_CRACK_IDS: readonly CrackEventId[] = [
  'act1_call',
  'act2_party',
  'act4_try_1',
  'act4_try_2',
];

export const OPTIONAL_CRACK_IDS: readonly CrackEventId[] = [
  'act1_opt',
  'act2_opt',
  'act3_reject',
  'act3_door',
  'act4_ta',
];

export interface CrackCommitResult {
  added: boolean;
  entry: CrackEntry | null;
  totalCount: number;
}

/**
 * Honest Hidden Cracks Ledger (D-004, D-005, D-010, D-018).
 * - Deduplicates strictly by named event_id (impossible to farm empty clicks or repeat nodes)
 * - Explicitly ignores uncontrolled TA light leaks and empty-space presses
 * - Resets cleanly to 0 on every new run (never persists across playthroughs)
 */
export class HiddenCracksLedger {
  private entries: CrackEntry[] = [];
  private seen = new Set<CrackEventId>();

  public reset(): void {
    this.entries = [];
    this.seen.clear();
  }

  public get count(): number {
    return this.entries.length;
  }

  public get log(): readonly CrackEntry[] {
    return this.entries;
  }

  public has(eventId: CrackEventId): boolean {
    return this.seen.has(eventId);
  }

  /**
   * Commit a player-initiated light attempt on a named interaction node.
   * Returns { added: false } if event_id was already recorded.
   */
  public commitAttempt(
    eventId: CrackEventId,
    outcome: 'success' | 'failed' | 'sputtered',
    timestamp: number = Date.now(),
    overrideEchoTag?: SceneEchoTag
  ): CrackCommitResult {
    if (this.seen.has(eventId)) {
      return { added: false, entry: null, totalCount: this.entries.length };
    }

    const entry: CrackEntry = {
      event_id: eventId,
      scene_echo_tag: overrideEchoTag ?? EVENT_ECHO_MAP[eventId],
      outcome,
      isCrookedEmbarrassment: eventId === 'act2_party',
      timestamp,
    };

    this.seen.add(eventId);
    this.entries.push(entry);
    return { added: true, entry, totalCount: this.entries.length };
  }

  /**
   * Honest finale door opening calculation (D-005, D-010):
   * - < FULL_OPEN_THRESHOLD (4-5 cracks): 'narrow' (sideways squeeze with friction)
   * - >= FULL_OPEN_THRESHOLD (6-9 cracks): 'full' (entire door swings wide open)
   */
  public resolveFinaleDoorMode(config: GameConfig): FinaleDoorMode {
    if (this.entries.length <= 0) return 'narrow';
    return this.entries.length >= config.FULL_OPEN_THRESHOLD ? 'full' : 'narrow';
  }

  /**
   * Compute synchronized finale chime timestamps within FINAL_REVEAL_TOTAL_CHIME_SEC (1.8-2.2s).
   * Chronological order preserves the year-long arc (Act 1 -> Act 2 -> Act 3 -> Act 4).
   */
  public buildRevealSchedule(
    config: GameConfig
  ): Array<{ index: number; time: number; entry: CrackEntry }> {
    const n = this.entries.length;
    if (n === 0) return [];
    const total = config.FINAL_REVEAL_TOTAL_CHIME_SEC;
    // Slight musical acceleration on the final two arena knocks while keeping Act 1-3 distinct
    const leadIn = 0.14;
    const span = Math.max(0.4, total - leadIn - 0.18);
    return this.entries.map((entry, idx) => {
      const ratio = n === 1 ? 0.5 : idx / (n - 1);
      // Gentle ease-in curve so early memories breathe slightly longer, final two feel urgent
      const curved = Math.pow(ratio, 0.92);
      return {
        index: idx,
        time: Number((leadIn + curved * span).toFixed(3)),
        entry,
      };
    });
  }

  /**
   * Seed exact preset crack counts for ?debug=1 finale testing (4, 5, 6, or 9).
   */
  public seedForDebug(targetCount: number): void {
    this.reset();
    const order: Array<{ id: CrackEventId; outcome: 'success' | 'failed' | 'sputtered' }> = [
      { id: 'act1_call', outcome: 'success' },
      { id: 'act2_party', outcome: 'sputtered' },
      { id: 'act4_try_1', outcome: 'failed' },
      { id: 'act4_try_2', outcome: 'failed' },
      { id: 'act1_opt', outcome: 'success' },
      { id: 'act2_opt', outcome: 'failed' },
      { id: 'act3_reject', outcome: 'success' },
      { id: 'act3_door', outcome: 'success' },
      { id: 'act4_ta', outcome: 'success' },
    ];
    // Sort chronologically for natural memory playback order
    const chronoRank: Record<CrackEventId, number> = {
      act1_opt: 1,
      act1_call: 2,
      act2_opt: 3,
      act2_party: 4,
      act3_reject: 5,
      act3_door: 6,
      act4_ta: 7,
      act4_try_1: 8,
      act4_try_2: 9,
    };
    const picked = order.slice(0, Math.max(1, Math.min(9, targetCount)));
    picked.sort((a, b) => chronoRank[a.id] - chronoRank[b.id]);
    for (const item of picked) {
      this.commitAttempt(item.id, item.outcome);
    }
  }
}
