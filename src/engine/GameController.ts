import { SoundEngine } from '../audio/SoundEngine';
import { createConfig, type GameConfig } from '../config';
import {
  applyAct3OnlyDownLightCap,
  attemptEnterAct3Door,
  createAct3State,
  markAct3Helped,
  markAct3Rejected,
  stepAct3,
  type Act3State,
} from '../core/act3';
import {
  createAct4FinaleState,
  formatArenaClock,
  handleFinalDoorAttempt,
  startFinaleReveal,
  stepAct4Finale,
  type Act4FinaleState,
} from '../core/act4';
import { HiddenCracksLedger } from '../core/cracks';
import { updateNPCsAndGazes } from '../core/gaze';
import {
  clamp,
  dist,
  rectToSegments,
  resolveCircleRects,
  type Segment,
} from '../core/geometry';
import { buildLevel, type LevelBlueprint } from '../core/levels';
import { createInitialPlayerState, stepPlayerStealthLight } from '../core/stealthLight';
import type {
  ActId,
  AccessibilitySettings,
  PlayerState,
  Rect,
  RoommateBond,
  Vec2,
} from '../core/types';
import { SceneRenderer } from '../render/SceneRenderer';
import { OverlayUI, type WorldBubbleView } from '../ui/OverlayUI';
import { createDefaultKeyBindings, formatKeyCode, InputManager } from './InputManager';

export class GameController {
  public readonly config: GameConfig;
  public readonly ledger = new HiddenCracksLedger();
  public readonly sound: SoundEngine;
  public readonly renderer: SceneRenderer;
  public readonly input: InputManager;
  public readonly ui: OverlayUI;

  private settings: AccessibilitySettings = {
    shakeScale: 0.85,
    reduceFlash: false,
    colorblindDualChannel: true,
    audioHapticPulse: false,
    masterVolume: 0.82,
  };

  private level: LevelBlueprint;
  private player: PlayerState;
  private act3: Act3State = createAct3State();
  private act4: Act4FinaleState = createAct4FinaleState();
  private roommateBond: RoommateBond = 'bond_warm';

  private started = false;
  private paused = false;
  private debugEnabled: boolean;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;

  // Unscaled real-time hitstop & camera trauma (D-015 / stealth-and-light Edge Case)
  private hitstopTimer = 0;
  private trauma = 0;
  private fadeBlack = 0;
  private transitionState: { active: boolean; phase: 'out' | 'in'; timer: number; nextAct?: ActId } = {
    active: false,
    phase: 'out',
    timer: 0,
  };

  // Scripted beat timers
  private act1CallActive = false;
  private act2StageActive = false;
  private act2ApplauseTimer = 0;
  private act3OpeningPanTimer = 0;
  private act4CaptainGlimpseTimer = 0;
  private act4CaptainGlimpseStarted = false;
  private act4TaTimer = 0;
  private act4TaDeparted = false;
  private epilogueGraceTimer = 0;
  private creditsShown = false;

  // Transient feedback bubbles
  private transientBubbles: Array<{
    id: string;
    pos: Vec2;
    text: string;
    tone: 'neutral' | 'warm' | 'cold' | 'sting';
    timer: number;
  }> = [];

  constructor(canvasRoot: HTMLElement, overlayRoot: HTMLElement) {
    this.config = createConfig();
    this.debugEnabled =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('debug') === '1';

    this.sound = new SoundEngine(this.config);
    this.renderer = new SceneRenderer(canvasRoot, this.config);

    const bindings = createDefaultKeyBindings();
    this.input = new InputManager(
      canvasRoot,
      bindings,
      () => this.togglePause(),
      () => this.sound.unlock()
    );

    this.ui = new OverlayUI(
      overlayRoot,
      this.settings,
      bindings,
      this.config,
      this.debugEnabled,
      {
        onStartGame: () => this.startNewRun(),
        onReplayGame: () => this.startNewRun(),
        onResumeGame: () => this.setPaused(false),
        onTogglePause: () => this.togglePause(),
        onSettingsChange: (patch) => this.applySettings(patch),
        onStartRebind: (target, done) => this.input.startRebind(target, done),
        onDebugJump: (target) => this.handleDebugJump(target),
        onDebugConfigChange: (key, value) => {
          (this.config as unknown as Record<string, number>)[key] = value;
          this.sound.setConfig(this.config);
        },
        onDebugAudioTest: (kind) => {
          this.sound.unlock();
          if (kind === 'buried') this.sound.playCrackSeed('buried');
          else if (kind === 'finale') this.sound.playCrackSeed('finale');
          else if (kind === 'epilogue') this.sound.playCrackSeed('epilogue');
          else if (kind === 'door_narrow') this.sound.playDoorOpen('narrow');
          else if (kind === 'door_full') this.sound.playDoorOpen('full');
          else this.sound.playFinaleCrackWithEcho(kind, 0);
        },
      }
    );

    this.level = buildLevel('act1a', this.config, this.roommateBond);
    this.player = createInitialPlayerState(this.level.playerStart, 0.85);
    this.renderer.loadLevel(this.level, this.player.pos);

    window.addEventListener('resize', () => this.renderer.resize());
    this.exposeTestHook();
    this.startLoop();
  }

  private exposeTestHook(): void {
    const win = window as unknown as Record<string, unknown>;
    win.__GAME_TEST__ = {
      start: () => {
        this.ui.hideTitle();
        this.startNewRun();
      },
      jump: (target: string) => {
        this.ui.hideTitle();
        this.handleDebugJump(target);
      },
      getState: () => ({
        started: this.started,
        paused: this.paused,
        actId: this.level.actId,
        playerPos: { ...this.player.pos },
        lightPower: this.player.lightPower,
        stealthed: this.player.stealthed,
        gazeCount: this.player.gazeCount,
        crackCount: this.ledger.count,
        crackLog: this.ledger.log.map((e) => ({
          event_id: e.event_id,
          scene_echo_tag: e.scene_echo_tag,
          outcome: e.outcome,
        })),
        roommateBond: this.roommateBond,
        act3Outcome: this.act3.outcome,
        act4Phase: this.act4.phase,
        act4DoorMode: this.act4.doorMode,
        revealedCracks: [...this.act4.revealedCrackIndices],
      }),
      stepAct2SputterDemo: () => {
        // Position protagonist cleanly onto Act 2 stage for inspection
        this.ui.hideTitle();
        this.started = true;
        this.loadAct('act2', 0.78);
        this.player.pos = { x: 0, y: -185 };
        this.renderer.snapCamera({ x: -85, y: -155 }, 1.15, { y: 3.6, z: 7.2 });
        this.activateAct2Stage();
        this.player.sputterPhase = 'rising';
        this.player.sputterTimer = 0.35;
        this.player.lightCharge = 0.38;
      },
      triggerFinaleRevealAtMidpoint: (crackCount: number) => {
        this.ui.hideTitle();
        this.started = true;
        this.ledger.seedForDebug(crackCount);
        this.loadAct('act4b', 0.2);
        this.player.pos = { x: 0, y: -185 };
        startFinaleReveal(this.act4, this.ledger, this.config);
        // Light all cracks for crisp visual inspection of the glowing door fractures!
        this.act4.revealTimer = 0.2;
        this.act4.revealedCrackIndices = this.act4.revealSchedule.map((s) => s.index);
        this.ui.setArenaClock(null);
        this.ui.setPauseButtonVisible(false);
        this.ui.clearActWhisper();
        this.renderer.snapCamera({ x: 0, y: -254 }, 2.05, { y: -0.25, z: 6.4 });
      },
      setPlayerPos: (x: number, y: number) => {
        this.player.pos.x = x;
        this.player.pos.y = y;
        this.renderer.snapCamera(this.player.pos, 1.15);
      },
      togglePause: () => this.togglePause(),
    };
  }

  public startNewRun(): void {
    this.sound.unlock();
    this.started = true;
    this.paused = false;
    this.creditsShown = false;
    this.ledger.reset(); // Never carries cracks across runs (hidden-cracks Edge Case)
    this.roommateBond = 'bond_warm';
    this.act3 = createAct3State();
    this.act4 = createAct4FinaleState();
    this.ui.hideCredits();
    this.ui.hideIntertitle();
    this.ui.setPaused(false);
    this.ui.setPauseButtonVisible(true);
    this.loadAct('act1a', 0.85);
  }

  private applySettings(patch: Partial<AccessibilitySettings>): void {
    this.settings = { ...this.settings, ...patch };
    if (patch.masterVolume !== undefined) {
      this.sound.setMasterVolume(patch.masterVolume);
    }
  }

  private togglePause(): void {
    if (!this.started || this.creditsShown) return;
    // Do not interrupt finale reveal or promptless epilogue
    if (
      this.level.actId === 'act4b' &&
      (this.act4.phase === 'revealing_cracks' ||
        this.act4.phase === 'opening_door' ||
        this.act4.phase === 'epilogue_corridor')
    ) {
      return;
    }
    this.setPaused(!this.paused);
  }

  private setPaused(paused: boolean): void {
    this.paused = paused;
    this.ui.setPaused(paused);
    if (paused) {
      this.input.clearAll();
    } else {
      this.lastTimestamp = performance.now();
    }
  }

  private handleDebugJump(target: string): void {
    this.sound.unlock();
    this.started = true;
    this.paused = false;
    this.creditsShown = false;
    this.ui.hideCredits();
    this.ui.hideIntertitle();
    this.ui.setPaused(false);
    this.ui.setPauseButtonVisible(true);

    if (target === 'act3_cold') {
      this.act3 = createAct3State();
      this.roommateBond = 'bond_cooled';
      this.act3.roommateState = 'rejected';
      this.act3.bond = 'bond_cooled';
      this.act3.outcome = 'rejected_entered';
      this.act3.coldRoomActive = true;
      this.act3.coldRoomStartPower = 0.78;
      this.act3.coldRoomTimer = 0;
      this.loadAct('act3_cold', 0.78);
      this.ui.clearActWhisper();
      this.renderer.snapCamera({ x: 0, y: 72 }, 0.9, { y: 5.0, z: 6.4 });
      return;
    }

    if (target.startsWith('finale_')) {
      const count = Number(target.split('_')[1] || 6);
      this.ledger.seedForDebug(count);
      this.loadAct('act4b', 0.2);
      this.player.pos = { x: 0, y: -185 };
      startFinaleReveal(this.act4, this.ledger, this.config);
      this.sound.cutToAbsoluteSilence();
      this.ui.setArenaClock(null);
      this.ui.setPauseButtonVisible(false);
      this.ui.clearActWhisper();
      this.renderer.snapCamera({ x: 0, y: -254 }, 2.05, { y: -0.25, z: 6.4 });
      return;
    }

    if (target === 'epilogue') {
      this.ledger.seedForDebug(6);
      this.loadAct('act4b', 0.2);
      startFinaleReveal(this.act4, this.ledger, this.config);
      this.act4.revealedCrackIndices = this.act4.revealSchedule.map((s) => s.index);
      this.act4.doorOpenProgress = 1;
      this.act4.phase = 'epilogue_corridor';
      this.player.pos = { x: 0, y: -495 };
      this.player.stealthDisabled = false;
      this.epilogueGraceTimer = 0.8;
      this.ui.setArenaClock(null);
      this.ui.setPauseButtonVisible(false);
      this.ui.clearActWhisper();
      this.renderer.snapCamera({ x: 0, y: -690 }, 1.25, { y: 1.1, z: 6.8 });
      this.sound.setAmbient('empty_room');
      this.sound.startEpilogueBreeze();
      return;
    }

    const actMap: Record<string, { act: ActId; power: number }> = {
      act1a: { act: 'act1a', power: 0.85 },
      act1b: { act: 'act1b', power: 0.85 },
      act2: { act: 'act2', power: 0.78 },
      act3: { act: 'act3', power: 0.72 },
      act4a: { act: 'act4a', power: 0.2 },
      act4b: { act: 'act4b', power: 0.2 },
    };
    const spec = actMap[target] ?? actMap.act1a;
    if (spec.act === 'act3') {
      this.act3 = createAct3State();
    }
    if (spec.act === 'act4b') {
      this.act4 = createAct4FinaleState();
      if (this.ledger.count < 2) {
        this.ledger.commitAttempt('act1_call', 'success');
        this.ledger.commitAttempt('act2_party', 'sputtered');
      }
    }
    this.loadAct(spec.act, spec.power);
  }

  private loadAct(actId: ActId, carryPower: number): void {
    this.level = buildLevel(actId, this.config, this.roommateBond);
    this.player = createInitialPlayerState(this.level.playerStart, carryPower);
    this.player.stealthDisabled = this.level.stealthDisabledByDefault;
    this.transientBubbles = [];

    this.act1CallActive = false;
    this.act2StageActive = false;
    this.act2ApplauseTimer = 0;
    this.act3OpeningPanTimer = actId === 'act3' ? 1.8 : 0;
    this.act4CaptainGlimpseTimer = 0;
    this.act4CaptainGlimpseStarted = false;
    this.act4TaTimer = 0;
    this.act4TaDeparted = false;
    this.epilogueGraceTimer = 0;

    if (actId === 'act3') {
      this.act3 = createAct3State();
    } else if (actId === 'act4b') {
      this.act4 = createAct4FinaleState();
      this.player.lightPower = applyAct3OnlyDownLightCap(carryPower, this.config);
    }

    this.renderer.loadLevel(this.level, this.player.pos);
    this.sound.stopEpilogueBreeze(0.04);
    this.sound.setAmbient(this.level.ambientKind);

    // Restrained single-note felt piano breaths at pivotal atmosphere shifts (never melodramatic)
    if (actId === 'act1a') {
      this.sound.playFeltPianoNote(62, 0.09, 3.2, 0.25); // D4 quiet afternoon room
    } else if (actId === 'act3_cold') {
      this.sound.playFeltPianoNote(57, 0.085, 3.4, 0.15); // A3 solitary hollow cold note
    } else if (actId === 'act4a') {
      this.sound.playFeltPianoInterval([55, 62], 0.08, 0.45, 3.6); // G3 -> D4 blue-hour dusk
    }

    this.ui.clearBubbles();
    this.ui.hideIntertitle();
    this.ui.setArenaClock(actId === 'act4b' ? formatArenaClock(this.act4.displayClockSec) : null);
    this.ui.setPauseButtonVisible(actId !== 'act3_cold');
    if (actId !== 'act3_cold') {
      this.ui.flashActWhisper(this.level.title);
    }
  }

  private beginTransition(nextAct: ActId): void {
    if (this.transitionState.active) return;
    this.transitionState = { active: true, phase: 'out', timer: 0, nextAct };
  }

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      const unscaledDt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;

      if (this.paused) {
        this.renderCurrentFrame(0);
        return;
      }

      // Unscaled real-time hitstop decay (always restores time scale 1.0 even across pause/tab-switch!)
      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - unscaledDt);
        this.trauma = Math.max(0, this.trauma - unscaledDt * 1.4);
        this.renderCurrentFrame(unscaledDt * 0.08);
        return;
      }

      this.elapsedTime += unscaledDt;
      this.trauma = Math.max(0, this.trauma - unscaledDt * 1.65);

      if (this.started && !this.creditsShown) {
        this.stepSimulation(unscaledDt);
      }

      this.renderCurrentFrame(unscaledDt);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getCollisionRects(): Rect[] {
    const rects: Rect[] = [];
    for (const p of this.level.props) {
      if (p.blocksMovement) rects.push(p.rect);
    }

    // Act 3 physical choke-point block while roommate box is still waiting (unavoidable D-012!)
    if (this.level.actId === 'act3') {
      const rmBox = this.level.boxes[0];
      if (rmBox && rmBox.state === 'waiting') {
        rects.push({ x: -16, y: -54, w: 46, h: 108 });
      }
    }

    // Act 4B monumental door barrier: solid until walking_through, narrow gap leaves center passage
    if (this.level.actId === 'act4b') {
      const doorOpen =
        this.act4.phase === 'walking_through' ||
        this.act4.phase === 'epilogue_corridor' ||
        this.act4.phase === 'credits';
      if (!doorOpen) {
        rects.push({ x: -72, y: -268, w: 144, h: 28 });
      } else if (this.act4.doorMode === 'narrow') {
        // Leave tight navigable 48px gap around center x=0 (player radius 18px -> snug squeeze, never softlocks!)
        rects.push({ x: -72, y: -268, w: 48, h: 28 });
        rects.push({ x: 24, y: -268, w: 48, h: 28 });
      }
    }

    return rects;
  }

  private getGazeOccluders(): Segment[] {
    const segs: Segment[] = [];
    for (const p of this.level.props) {
      if (p.blocksGaze) {
        segs.push(...rectToSegments(p.rect));
      }
    }
    if (this.level.actId === 'act4b') {
      const doorOpen =
        this.act4.phase === 'walking_through' || this.act4.phase === 'epilogue_corridor';
      if (!doorOpen) {
        segs.push(...rectToSegments({ x: -72, y: -268, w: 144, h: 28 }));
      }
    }
    return segs;
  }

  private stepSimulation(dt: number): void {
    // Handle smooth black fade transitions between acts
    if (this.transitionState.active) {
      this.transitionState.timer += dt;
      if (this.transitionState.phase === 'out') {
        this.fadeBlack = clamp(this.transitionState.timer / 0.65, 0, 1);
        if (this.transitionState.timer >= 0.65 && this.transitionState.nextAct) {
          const next = this.transitionState.nextAct;
          this.loadAct(next, this.player.lightPower);
          this.transitionState.phase = 'in';
          this.transitionState.timer = 0;
        }
      } else {
        this.fadeBlack = clamp(1 - this.transitionState.timer / 0.7, 0, 1);
        if (this.transitionState.timer >= 0.7) {
          this.fadeBlack = 0;
          this.transitionState.active = false;
        }
      }
      return;
    }

    const input = this.input.poll();
    const occluders = this.getGazeOccluders();
    const colliders = this.getCollisionRects();

    // Update transient bubbles
    for (let i = this.transientBubbles.length - 1; i >= 0; i--) {
      this.transientBubbles[i].timer -= dt;
      if (this.transientBubbles[i].timer <= 0) {
        this.transientBubbles.splice(i, 1);
      }
    }

    // Special Act 3 Cold Room 4-second sequence (D-017)
    if (this.level.actId === 'act3_cold') {
      this.stepAct3ColdRoom(dt, occluders);
      return;
    }

    // Update NPCs & wall-occluded red gazes
    const gazeEval = updateNPCsAndGazes(
      this.level.npcs,
      this.player,
      dt,
      this.elapsedTime,
      this.config,
      occluders
    );

    const taNpc = this.level.npcs.find((n) => n.kind === 'ta' && !n.hidden);
    const carriedBox = this.level.boxes.find((b) => b.id === this.player.carryingBoxId) ?? null;

    const finaleLockedControls =
      this.level.actId === 'act4b' &&
      (this.act4.phase === 'revealing_cracks' ||
        this.act4.phase === 'opening_door' ||
        this.act4.phase === 'stopped_outside');

    const isAct2Locked = this.act2StageActive || this.act2ApplauseTimer > 0;
    const isAct3Settling = this.level.actId === 'act3' && this.act3.outcome !== 'pending';
    const canMove = !finaleLockedControls && !isAct2Locked && !isAct3Settling && this.act3OpeningPanTimer <= 0;

    // Narrow gap squeeze detection in Act 4B doorway
    this.player.squeezingGap =
      this.level.actId === 'act4b' &&
      this.act4.doorMode === 'narrow' &&
      this.act4.phase === 'walking_through' &&
      this.player.pos.y < -220 &&
      this.player.pos.y > -288;

    // In Act 4B Epilogue Corridor: keep player freely walkable; spontaneous Light triggers crisp 'ka' cut!
    if (this.level.actId === 'act4b' && this.act4.phase === 'epilogue_corridor') {
      this.epilogueGraceTimer += dt;
      const spontaneousLight = this.epilogueGraceTimer > 0.65 && input.lightJustPressed;
      if (spontaneousLight) {
        this.player.burstFlash = 0.55; // weak trembling ember (honest!)
        this.sound.cutToAbsoluteSilence();
        this.sound.playCrackSeed('epilogue');
        this.renderer.triggerHapticCornerPulse(0.7);
      }

      // Allow quiet gentle walking forward along the extended corridor
      let mx = input.moveX;
      let my = input.moveY;
      const mag = Math.hypot(mx, my);
      if (mag > 1) {
        mx /= mag;
        my /= mag;
      }
      this.player.vel.x = mx * this.config.BASE_MOVE_SPEED * 0.78;
      this.player.vel.y = my * this.config.BASE_MOVE_SPEED * 0.78;
      if (mag > 0.05) this.player.facing = Math.atan2(my, mx);
      this.player.pos = resolveCircleRects(
        { x: this.player.pos.x + this.player.vel.x * dt, y: this.player.pos.y + this.player.vel.y * dt },
        this.config.PLAYER_RADIUS,
        colliders
      );

      const fEvents = stepAct4Finale(this.act4, dt, false, spontaneousLight, this.config);
      this.fadeBlack = this.act4.epilogueFadeAlpha;
      this.sound.updateContinuous({
        dt,
        stealthed: false,
        gazeCount: 0,
        gazeIntensity: 0,
        chargingLight: false,
        lightCharge: 0,
        moveSpeed: Math.hypot(this.player.vel.x, this.player.vel.y),
        squeezingGap: false,
        inSilenceBeat: false,
      });

      if (fEvents.enterCredits) {
        this.creditsShown = true;
        this.ui.showCredits(fEvents.epilogueCrispCrackCut);
      }
      return;
    }

    // Step core stealth & light feel controller (D-016 simplified)
    const finalDoorNode = this.level.nodes.find((n) => n.kind === 'act4_final_door');
    const nearFinalDoor =
      this.level.actId === 'act4b' &&
      this.act4.phase === 'final_window' &&
      this.act4.gateUnlocked &&
      Boolean(finalDoorNode && dist(this.player.pos, finalDoorNode.pos) <= finalDoorNode.radius + 36);

    const slEvents = stepPlayerStealthLight(this.player, input, dt, this.config, {
      gazeHitCount: gazeEval.hitCount,
      gazePushDir: gazeEval.averagePushDir,
      taPos: taNpc ? taNpc.pos : null,
      carryingLightBox: Boolean(carriedBox && !carriedBox.heavy),
      carryingHeavyBox: Boolean(carriedBox && carriedBox.heavy),
      canMove,
      allowLightDecay: this.level.actId !== 'act1a' && this.level.actId !== 'act4b',
      finalEmberEasyTrigger: nearFinalDoor,
    });

    // Apply movement + wall collision resolution
    const nextPos = {
      x: this.player.pos.x + this.player.vel.x * dt,
      y: this.player.pos.y + this.player.vel.y * dt,
    };
    this.player.pos = resolveCircleRects(nextPos, this.config.PLAYER_RADIUS, colliders);

    // Clamp to level bounds defensively (prevent any escape/softlock)
    this.player.pos.x = clamp(
      this.player.pos.x,
      this.level.bounds.x + this.config.PLAYER_RADIUS,
      this.level.bounds.x + this.level.bounds.w - this.config.PLAYER_RADIUS
    );
    this.player.pos.y = clamp(
      this.player.pos.y,
      this.level.bounds.y + this.config.PLAYER_RADIUS,
      this.level.bounds.y + this.level.bounds.h - this.config.PLAYER_RADIUS
    );

    // Trigger tactile audio/camera reactions for stealthLight events
    if (slEvents.stealthDenied) {
      this.sound.playStealthDenied();
      this.trauma = Math.min(1, this.trauma + 0.18);
    }
    if (slEvents.gazeStaggered) {
      this.sound.playMultiGazeBreak();
      this.trauma = Math.min(1, this.trauma + 0.45);
    }
    if (slEvents.taLeaked) {
      this.sound.playTASkippedBeat(); // D-008: NEVER commits a crack!
    }
    if (slEvents.sputterIgnited) {
      this.sound.playSputterIgnite();
    }
    if (slEvents.sputterCrackled) {
      this.sound.playSputterCrackle();
      this.trauma = Math.min(1, this.trauma + 0.25);
    }
    if (slEvents.sputterFinished) {
      this.onAct2SputterExtinguished();
    }
    if (slEvents.multiGazeBroken) {
      this.sound.playMultiGazeBreak();
      this.trauma = Math.min(1, this.trauma + 0.55);
      this.handleLightAttemptOutcome('failed');
    }
    if (slEvents.burstTriggered) {
      this.handleLightAttemptOutcome('success');
    }

    // Update continuous audio bed & filters
    const inSilence =
      this.level.actId === 'act4b' &&
      (this.act4.phase === 'revealing_cracks' || this.act4.phase === 'opening_door');
    this.sound.updateContinuous({
      dt,
      stealthed: this.player.stealthed,
      gazeCount: gazeEval.hitCount,
      gazeIntensity: gazeEval.closestIntensity,
      chargingLight: this.player.chargingLight,
      lightCharge: this.player.lightCharge,
      moveSpeed: Math.hypot(this.player.vel.x, this.player.vel.y),
      squeezingGap: this.player.squeezingGap,
      inSilenceBeat: inSilence,
    });

    // Subtle rising trauma while charging under red gaze
    if (this.player.chargingLight && gazeEval.hitCount > 0) {
      this.trauma = Math.max(this.trauma, 0.18 + this.player.lightCharge * 0.26);
    }

    // Handle Request Box pickups & drops (Act 1 light box & Act 3 roommate heavy box)
    this.stepRequestBoxes();

    // Per-Act progression triggers
    this.stepActTriggers(dt);
  }

  private stepRequestBoxes(): void {
    for (const box of this.level.boxes) {
      if (box.state === 'waiting') {
        // Holding Stealth near box smoothly accepts & picks it up
        if (this.player.stealthed && !this.player.carryingBoxId && dist(this.player.pos, box.pos) <= 68) {
          box.state = 'carried';
          this.player.carryingBoxId = box.id;
          const owner = this.level.npcs.find((n) => n.id === box.ownerId);
          if (owner) owner.bubbleTimer = 0;
        }
      } else if (box.state === 'carried' && this.player.carryingBoxId === box.id) {
        box.pos.x = this.player.pos.x;
        box.pos.y = this.player.pos.y;

        // Dropping stealth mid-carry gently resets box back home (gaze-and-requests Edge Case)
        if (!this.player.stealthed) {
          box.state = 'waiting';
          box.pos.x = box.homePos.x;
          box.pos.y = box.homePos.y;
          this.player.carryingBoxId = null;
          continue;
        }

        // Delivered to drop zone!
        if (dist(this.player.pos, box.dropTarget) <= 56) {
          box.state = 'delivered';
          this.player.carryingBoxId = null;
          this.sound.playWarmThanks();
          this.pushBubble('box_thanks', { ...box.dropTarget }, box.thanksBubble, 'warm', 3.0);

          if (box.id === 'act3_roommate_box') {
            markAct3Helped(this.act3);
            this.roommateBond = 'bond_warm';
          }
        }
      }
    }
  }

  /**
   * Process Light burst (or multi-gaze break) against named interaction nodes & request boxes.
   * Empty space presses NEVER commit cracks (D-005).
   */
  private handleLightAttemptOutcome(outcome: 'success' | 'failed'): void {
    const r = this.config.LIGHT_BURST_RADIUS;

    // 1. Check Request Box rejection (Act 3 Roommate OR Act 1 small box)
    if (outcome === 'success') {
      for (const box of this.level.boxes) {
        if (box.state === 'waiting' && dist(this.player.pos, box.pos) <= r) {
          box.state = 'rejected';
          const owner = this.level.npcs.find((n) => n.id === box.ownerId);

          if (box.id === 'act3_roommate_box') {
            markAct3Rejected(this.act3);
            this.roommateBond = 'bond_cooled';
            this.commitCrackAndBuriedAudio('act3_reject', 'success');
            this.sound.playRejectSting();
            this.player.rejectStaggerTimer = this.config.REJECT_STAGGER_DURATION;
            this.player.staggerDir = { x: -1, y: 0 };
            this.trauma = Math.min(1, this.trauma + 0.55);

            if (owner) {
              owner.bubbleText = box.rejectBubble;
              owner.bubbleTimer = 3.2;
              owner.walkingAway = true;
              owner.walkTarget = { x: -490, y: -40 };
              owner.walkSpeed = 62;
              if (owner.cone) owner.cone.active = true;
            }
            this.pushBubble('rm_reject', { ...box.pos }, box.rejectBubble, 'sting', 3.2);
          } else {
            this.sound.playBreakthroughChime();
            this.pushBubble('cm_reject', { ...box.pos }, box.rejectBubble, 'cold', 2.4);
          }
          return;
        }
      }
    }

    // 2. Check named interaction nodes in current act
    for (const node of this.level.nodes) {
      if (!node.active || node.completed) continue;
      if (dist(this.player.pos, node.pos) > Math.max(node.radius, r)) continue;

      if (node.kind === 'tutorial_lamp' && outcome === 'success') {
        node.completed = true;
        this.hitstopTimer = this.config.LIGHT_BURST_HITSTOP;
        this.sound.playBreakthroughChime(2);
        this.sound.playFeltPianoInterval([62, 69], 0.085, 0.24, 3.0);
        const exit = this.level.nodes.find((n) => n.kind === 'act_exit_door');
        if (exit) exit.active = true;
        return;
      }

      if (node.kind === 'act1_opt') {
        node.completed = true;
        this.commitCrackAndBuriedAudio('act1_opt', outcome);
        if (outcome === 'success') {
          this.hitstopTimer = this.config.LIGHT_BURST_HITSTOP;
          this.sound.playBreakthroughChime(4);
          this.pushBubble('a1_opt_ok', { ...node.pos }, '原来是这样，谢了', 'warm', 2.8);
        }
        return;
      }

      if (node.kind === 'act1_call_zone' && this.act1CallActive && outcome === 'success') {
        node.completed = true;
        this.act1CallActive = false;
        this.player.act1CallMode = false;
        this.player.stealthDisabled = false;
        this.hitstopTimer = this.config.LIGHT_BURST_HITSTOP;
        this.sound.playBreakthroughChime(5);
        this.sound.playFeltPianoInterval([64, 71], 0.08, 0.28, 3.2);
        this.commitCrackAndBuriedAudio('act1_call', 'success');
        const teacher = this.level.npcs.find((n) => n.id === 'a1b_teacher');
        if (teacher) {
          teacher.bubbleText = '答得很透彻，请坐';
          teacher.bubbleTimer = 4.0;
          if (teacher.cone) teacher.cone.active = false;
        }
        const exit = this.level.nodes.find((n) => n.kind === 'act_exit_door');
        if (exit) exit.active = true;
        return;
      }

      if (node.kind === 'act2_opt') {
        node.completed = true;
        this.commitCrackAndBuriedAudio('act2_opt', outcome);
        if (outcome === 'success') {
          this.hitstopTimer = this.config.LIGHT_BURST_HITSTOP;
          this.sound.playBreakthroughChime(0);
          this.pushBubble('a2_opt_ok', { ...node.pos }, '……哦，好吧', 'neutral', 2.5);
        } else {
          this.pushBubble('a2_opt_fail', { ...node.pos }, '怎么突然不说话了', 'sting', 2.6);
        }
        return;
      }

      if (node.kind === 'act3_opportunity_door') {
        const res = attemptEnterAct3Door(this.act3, this.player.lightPower, this.config);
        this.commitCrackAndBuriedAudio('act3_door', res.entered ? 'success' : 'failed');
        if (res.entered) {
          node.completed = true;
          this.hitstopTimer = this.config.LIGHT_BURST_HITSTOP;
          this.sound.playBreakthroughChime(-2);
          // Immediately step inside the D-017 4-second Cold White Room!
          this.loadAct('act3_cold', this.player.lightPower);
        } else {
          this.sound.playDoorShutClick();
        }
        return;
      }

      if (node.kind === 'act4_ta_window' && !this.act4TaDeparted) {
        node.completed = true;
        this.commitCrackAndBuriedAudio('act4_ta', outcome);
        if (outcome === 'success') {
          this.hitstopTimer = this.config.LIGHT_BURST_HITSTOP;
          this.sound.playBreakthroughChime(2);
        }
        // TA pauses half a beat, then calmly continues on their own departure path (D-008)
        const ta = this.level.npcs.find((n) => n.kind === 'ta');
        if (ta) {
          ta.bubbleText = '保重';
          ta.bubbleTimer = 2.0;
          ta.walkingAway = true;
          ta.walkTarget = { x: 0, y: -490 };
          ta.walkSpeed = 52;
        }
        this.act4TaDeparted = true;
        return;
      }

      if (node.kind === 'act4_final_door') {
        const attempt = handleFinalDoorAttempt(this.act4, this.ledger, this.config);
        if (attempt.action === 'fail_knock_1' || attempt.action === 'fail_knock_2') {
          this.sound.playMultiGazeBreak();
          if (attempt.crackAdded) {
            this.sound.playCrackSeed('buried');
            this.renderer.triggerHapticCornerPulse(0.4);
          }
          this.trauma = Math.min(1, this.trauma + 0.48);
          // Mild bounce-back from locked monumental door
          this.player.staggerTimer = 0.34;
          this.player.staggerDir = { x: 0, y: 1 };

          if (attempt.action === 'fail_knock_1') {
            // Re-pattern arena red gazes for Stage 2
            this.repatternArenaStage2();
          }
        } else if (attempt.action === 'trigger_reveal') {
          this.sound.cutToAbsoluteSilence();
          this.ui.setArenaClock(null);
          this.ui.setPauseButtonVisible(false);
          this.ui.clearActWhisper();
        }
        return;
      }
    }

    // Empty-space burst: subtle tactile feedback only, NEVER commits a crack (D-005)!
    if (outcome === 'success') {
      this.sound.playBreakthroughChime(-5);
    }
  }

  private commitCrackAndBuriedAudio(
    eventId: Parameters<HiddenCracksLedger['commitAttempt']>[0],
    outcome: 'success' | 'failed' | 'sputtered'
  ): void {
    const res = this.ledger.commitAttempt(eventId, outcome);
    if (res.added) {
      // D-004: Master sfx_crack_seed buried at -16 dB beneath active scene noise!
      this.sound.playCrackSeed('buried');
      this.renderer.triggerHapticCornerPulse(0.38);
    }
  }

  private activateAct2Stage(): void {
    if (this.act2StageActive) return;
    this.act2StageActive = true;
    this.player.stealthDisabled = true;
    this.player.lightSputterOnly = true;
    this.player.sputterPhase = 'idle';
    this.player.sputterTimer = 0;
    this.player.sputterCommitted = false;

    const host = this.level.npcs.find((n) => n.id === 'a2_host');
    if (host) {
      host.bubbleText = '抽中了！来展示一个？';
      host.bubbleTimer = 6.0;
    }
    // Lock surrounding audience cones inward onto the stage
    for (const id of ['a2_aud_1', 'a2_aud_2', 'a2_host']) {
      const npc = this.level.npcs.find((n) => n.id === id);
      if (npc?.cone) {
        npc.cone.locked = true;
        npc.cone.baseAngle = Math.atan2(this.player.pos.y - npc.pos.y, this.player.pos.x - npc.pos.x);
        npc.cone.angle = npc.cone.baseAngle;
        npc.cone.sweepAmplitude = 0.04;
      }
    }
  }

  private onAct2SputterExtinguished(): void {
    const stageNode = this.level.nodes.find((n) => n.kind === 'act2_stage_zone');
    if (stageNode) stageNode.completed = true;
    this.act2StageActive = false;
    this.act2ApplauseTimer = 2.6;
    this.sound.playPoliteApplause();
    // D-004 / D-019: Buried crisp 'ka' under polite applause -> guaranteed crooked crack!
    this.commitCrackAndBuriedAudio('act2_party', 'sputtered');
    const host = this.level.npcs.find((n) => n.id === 'a2_host');
    if (host) {
      host.bubbleText = '哈哈没事，下一个';
      host.bubbleTimer = 3.2;
    }
  }

  private repatternArenaStage2(): void {
    const j1 = this.level.npcs.find((n) => n.id === 'a4b_judge_l');
    const j2 = this.level.npcs.find((n) => n.id === 'a4b_judge_r');
    const j3 = this.level.npcs.find((n) => n.id === 'a4b_judge_mid');
    if (j1?.cone) {
      j1.cone.sweepSpeed = 1.38;
      j1.cone.sweepAmplitude = 0.72;
    }
    if (j2?.cone) {
      j2.cone.sweepSpeed = 1.25;
      j2.cone.sweepAmplitude = 0.68;
    }
    if (j3?.cone) {
      j3.cone.baseAngle = -Math.PI * 0.56;
      j3.cone.sweepSpeed = 1.2;
    }
  }

  private stepAct3ColdRoom(dt: number, occluders: Segment[]): void {
    // D-017 4-second Cold White Room sequence (no hard-cut plot-kill!)
    const interviewer = this.level.npcs.find((n) => n.id === 'a3c_interviewer');
    if (interviewer?.cone) {
      // Indifferent red beam glides coldly across protagonist from left to right
      interviewer.cone.angle = Math.PI * (0.3 + this.act3.coldRoomBeamProgress * 0.42);
    }
    const rmOutside = this.level.npcs.find((n) => n.id === 'a3c_roommate_outside');
    if (rmOutside) {
      rmOutside.hidden = !this.act3.coldRoomRoommateVisible;
    }

    updateNPCsAndGazes(this.level.npcs, this.player, dt, this.elapsedTime, this.config, occluders);

    const stepRes = stepAct3(this.act3, dt, this.player.lightPower, false, this.config);
    if (stepRes.updatedLightPower !== null) {
      this.player.lightPower = stepRes.updatedLightPower;
    }
    this.sound.updateContinuous({
      dt,
      stealthed: false,
      gazeCount: 0,
      gazeIntensity: 0,
      chargingLight: false,
      lightCharge: 0,
      moveSpeed: 0,
      squeezingGap: false,
      inSilenceBeat: false,
    });

    if (stepRes.transitionToAct4) {
      this.beginTransition('act4a');
    }
  }

  private stepActTriggers(dt: number): void {
    // Act 1A exit door
    if (this.level.actId === 'act1a') {
      const exit = this.level.nodes.find((n) => n.kind === 'act_exit_door');
      if (exit?.active && dist(this.player.pos, exit.pos) <= exit.radius) {
        this.beginTransition('act1b');
      }
      return;
    }

    // Act 1B teacher sudden roll call & exit
    if (this.level.actId === 'act1b') {
      const callNode = this.level.nodes.find((n) => n.kind === 'act1_call_zone');
      if (callNode && !callNode.completed && !this.act1CallActive) {
        if (dist(this.player.pos, callNode.pos) <= callNode.radius) {
          this.act1CallActive = true;
          this.player.stealthDisabled = true;
          this.player.act1CallMode = true;
          const teacher = this.level.npcs.find((n) => n.id === 'a1b_teacher');
          if (teacher) {
            teacher.bubbleText = '后排那位同学，你来说一下';
            teacher.bubbleTimer = 8.0;
            if (teacher.cone) {
              teacher.cone.baseAngle = Math.atan2(
                this.player.pos.y - teacher.pos.y,
                this.player.pos.x - teacher.pos.x
              );
              teacher.cone.angle = teacher.cone.baseAngle;
              teacher.cone.sweepAmplitude = 0.02;
            }
          }
        }
      }
      const exit = this.level.nodes.find((n) => n.kind === 'act_exit_door');
      if (exit?.active && dist(this.player.pos, exit.pos) <= exit.radius) {
        this.beginTransition('act2');
      }
      return;
    }

    // Act 2 stage trigger, applause timer, and exit
    if (this.level.actId === 'act2') {
      const stageNode = this.level.nodes.find((n) => n.kind === 'act2_stage_zone');
      if (stageNode && !stageNode.completed && !this.act2StageActive) {
        if (dist(this.player.pos, stageNode.pos) <= stageNode.radius) {
          this.activateAct2Stage();
        }
      }
      if (this.act2ApplauseTimer > 0) {
        this.act2ApplauseTimer = Math.max(0, this.act2ApplauseTimer - dt);
        if (this.act2ApplauseTimer === 0) {
          this.player.lightSputterOnly = false;
          this.player.stealthDisabled = false;
          const exit = this.level.nodes.find((n) => n.kind === 'act_exit_door');
          if (exit) exit.active = true;
        }
      }
      const exit = this.level.nodes.find((n) => n.kind === 'act_exit_door');
      if (exit?.active && dist(this.player.pos, exit.pos) <= exit.radius) {
        this.beginTransition('act3');
      }
      return;
    }

    // Act 3 opportunity door narrowing & 3 outcomes (D-011, D-012, D-017)
    if (this.level.actId === 'act3') {
      if (this.act3OpeningPanTimer > 0) {
        this.act3OpeningPanTimer = Math.max(0, this.act3OpeningPanTimer - dt);
      }
      const oppDoor = this.level.nodes.find((n) => n.kind === 'act3_opportunity_door');
      const nearDoor = Boolean(oppDoor && dist(this.player.pos, oppDoor.pos) <= oppDoor.radius + 16);

      // Convenience: if player rejected roommate and reaches open glowing doorway directly, allow entering cleanly
      if (
        nearDoor &&
        this.act3.outcome === 'pending' &&
        this.act3.roommateState === 'rejected' &&
        !this.act3.doorClosed &&
        this.player.pos.x >= 505
      ) {
        const res = attemptEnterAct3Door(this.act3, this.player.lightPower, this.config);
        this.commitCrackAndBuriedAudio('act3_door', res.entered ? 'success' : 'failed');
        if (res.entered) {
          this.sound.playBreakthroughChime(-2);
          this.loadAct('act3_cold', this.player.lightPower);
          return;
        }
      }

      const stepRes = stepAct3(this.act3, dt, this.player.lightPower, nearDoor, this.config);
      if (stepRes.doorJustClosed) {
        this.sound.playDoorShutClick();
      }
      if (stepRes.showSettlementText) {
        this.ui.showIntertitle(stepRes.showSettlementText);
      }
      if (stepRes.updatedLightPower !== null) {
        this.player.lightPower = stepRes.updatedLightPower;
      }
      if (stepRes.transitionToAct4) {
        this.beginTransition('act4a');
      }
      return;
    }

    // Act 4A stairwell Captain <=3s glimpse, TA departure, arena doorway
    if (this.level.actId === 'act4a') {
      const capStair = this.level.npcs.find((n) => n.id === 'captain_stairwell');
      if (capStair && !capStair.hidden) {
        if (!this.act4CaptainGlimpseStarted && this.player.pos.y < 245) {
          this.act4CaptainGlimpseStarted = true;
        }
        if (this.act4CaptainGlimpseStarted) {
          this.act4CaptainGlimpseTimer += dt;
          if (this.act4CaptainGlimpseTimer >= 3.0) {
            // Strictly <=3s glimpse, zero dialogue!
            capStair.cuppingLight = false;
            capStair.hidden = true;
          }
        }
      }

      // TA departure window at corridor north end
      const ta = this.level.npcs.find((n) => n.kind === 'ta');
      if (ta && !this.act4TaDeparted && this.player.pos.y < -40) {
        this.act4TaTimer += dt;
        if (this.act4TaTimer >= 8.5) {
          this.act4TaDeparted = true;
          ta.bubbleTimer = 0;
          ta.walkingAway = true;
          ta.walkTarget = { x: 0, y: -490 };
          ta.walkSpeed = 52;
        }
      }
      if (ta && ta.pos.y <= -435) {
        ta.hidden = true;
      }

      const exit = this.level.nodes.find((n) => n.kind === 'act_exit_door');
      if (exit?.active && dist(this.player.pos, exit.pos) <= exit.radius) {
        this.beginTransition('act4b');
      }
      return;
    }

    // Act 4B Finale state machine (05:00 countdown -> D-018 reveal -> door open -> walk through -> epilogue)
    if (this.level.actId === 'act4b') {
      const crossed = this.act4.phase === 'walking_through' && this.player.pos.y < -295;
      const fEvents = stepAct4Finale(this.act4, dt, crossed, false, this.config);

      // Update top arena clock strictly during countdown phases
      if (
        this.act4.phase === 'stage1' ||
        this.act4.phase === 'stage2' ||
        this.act4.phase === 'final_window'
      ) {
        this.ui.setArenaClock(
          formatArenaClock(this.act4.displayClockSec),
          this.act4.phase === 'final_window'
        );
      } else {
        this.ui.setArenaClock(null);
      }

      // D-018 Synchronized crack audio + distant original-scene echo fragment!
      for (const lit of fEvents.newlyLitCracks) {
        this.sound.playFinaleCrackWithEcho(lit.entry.scene_echo_tag, lit.index);
        this.trauma = Math.min(1, this.trauma + 0.14);
        this.renderer.triggerHapticCornerPulse(0.85);
      }

      if (fEvents.doorOpenStarted) {
        this.sound.playDoorOpen(fEvents.doorOpenStarted);
      }

      if (fEvents.playerControlRestored) {
        this.player.stealthDisabled = false;
        this.sound.setAmbient('empty_room');
        this.sound.startEpilogueBreeze();
      }

      if (this.act4.phase === 'stopped_outside') {
        this.ui.showIntertitle('你停在了门外。');
        this.fadeBlack = this.act4.epilogueFadeAlpha;
      }

      if (fEvents.enterCredits) {
        this.creditsShown = true;
        this.ui.hideIntertitle();
        this.ui.showCredits(false);
      }
    }
  }

  private pushBubble(
    id: string,
    pos: Vec2,
    text: string,
    tone: 'neutral' | 'warm' | 'cold' | 'sting',
    duration: number
  ): void {
    this.transientBubbles = this.transientBubbles.filter((b) => b.id !== id);
    this.transientBubbles.push({ id, pos, text, tone, timer: duration });
  }

  private renderCurrentFrame(dt: number): void {
    const occluders = this.getGazeOccluders();

    // Cinematic 3D camera focus overrides (Act 2 TA glance / Act 3 opening sightline / Cold Room / Finale Door / Epilogue)
    let focusOverride: Vec2 | null = null;
    let targetYOverride: number | undefined;
    let zoomOverride: { y: number; z: number } | null = null;

    if (this.level.actId === 'act2' && this.act2ApplauseTimer > 0.55) {
      // Uncontrollable glance toward TA calmly looking at phone by the evening window (D-008)
      const ta = this.level.npcs.find((n) => n.kind === 'ta');
      if (ta) {
        focusOverride = {
          x: this.player.pos.x * 0.22 + ta.pos.x * 0.78,
          y: this.player.pos.y * 0.22 + ta.pos.y * 0.78,
        };
        targetYOverride = 1.25;
        zoomOverride = { y: 2.8, z: 5.8 };
      }
    } else if (this.level.actId === 'act3' && this.act3OpeningPanTimer > 0.35) {
      // Opening transparent sightline to narrowing East Opportunity Door (D-012)
      focusOverride = { x: 255, y: 0 };
      targetYOverride = 1.15;
      zoomOverride = { y: 3.6, z: 6.8 };
    } else if (this.level.actId === 'act3_cold') {
      // Elevated 3/4 view clearing the 2.25m south wall to frame BOTH the stark cold table AND Roommate outside the closing doorway slit!
      focusOverride = { x: 0, y: 72 };
      targetYOverride = 0.9;
      zoomOverride = { y: 5.0, z: 6.4 };
    } else if (this.level.actId === 'act4b') {
      if (this.act4.phase === 'revealing_cracks') {
        // Monumental low-angle upward hero shot framing the full 3.85m aged-oak door + 9 kintsugi cracks + small protagonist below!
        focusOverride = { x: 0, y: -254 };
        targetYOverride = 2.05;
        zoomOverride = { y: -0.25, z: 6.4 };
      } else if (this.act4.phase === 'opening_door') {
        focusOverride = { x: 0, y: -254 };
        targetYOverride = 1.55;
        zoomOverride = { y: 1.6, z: 6.2 };
      } else if (this.act4.phase === 'epilogue_corridor') {
        // Serene inside-corridor low-angle gaze down the twilight windows toward the 4.15m next door & lone red beam!
        const focusY = Math.min(-690, this.player.pos.y - 195);
        focusOverride = { x: this.player.pos.x * 0.35, y: focusY };
        targetYOverride = 1.25;
        zoomOverride = { y: 1.1, z: 6.8 };
      }
    }

    this.renderer.renderFrame({
      level: this.level,
      player: this.player,
      npcs: this.level.npcs,
      occluders,
      act3: this.act3,
      act4: this.act4,
      crackLog: this.ledger.log,
      settings: this.settings,
      cameraFocusOverride: focusOverride,
      cameraTargetY: targetYOverride,
      cameraZoomOverride: zoomOverride,
      trauma: this.trauma,
      fadeBlack: this.fadeBlack,
      time: this.elapsedTime,
      dt,
    });

    // Project diegetic micro-bubbles (STRICTLY empty during Finale Reveal & Promptless Epilogue!)
    const suppressBubbles =
      !this.started ||
      this.creditsShown ||
      this.level.actId === 'act3_cold' ||
      (this.level.actId === 'act4b' &&
        (this.act4.phase === 'revealing_cracks' ||
          this.act4.phase === 'opening_door' ||
          this.act4.phase === 'walking_through' ||
          this.act4.phase === 'epilogue_corridor'));

    if (suppressBubbles) {
      this.ui.clearBubbles();
    } else {
      const bubbles: WorldBubbleView[] = [];
      for (const npc of this.level.npcs) {
        if (!npc.hidden && npc.bubbleText && (npc.bubbleTimer ?? 0) > 0) {
          // Only show nearby ambient bubbles so screen stays whisper-clean
          if (dist(this.player.pos, npc.pos) <= 440 || this.act1CallActive || this.act2StageActive || this.act2ApplauseTimer > 0) {
            const proj = this.renderer.projectWorldToScreen(npc.pos, 1.98);
            bubbles.push({
              id: `npc_${npc.id}`,
              text: npc.bubbleText,
              screenX: proj.x,
              screenY: proj.y,
              tone: npc.kind === 'roommate' && this.roommateBond === 'bond_cooled' ? 'sting' : 'neutral',
              visible: proj.visible,
            });
          }
        }
      }

      const bKeys = this.input.getBindings();
      const sKey = formatKeyCode(bKeys.stealth);
      const lKey = formatKeyCode(bKeys.light);

      // Contextual world-space action signifiers (factual keys & goals ONLY — zero numeric HUD, zero preaching!)
      for (const node of this.level.nodes) {
        if (!node.active || node.completed) continue;
        const d = dist(this.player.pos, node.pos);

        if (node.kind === 'tutorial_lamp' && d <= 440) {
          const proj = this.renderer.projectWorldToScreen(node.pos, 1.95);
          bubbles.push({
            id: `node_${node.id}`,
            text: d <= 115 ? `长按 ${lKey} / 空格 点亮` : `走到灯旁 · 长按 ${lKey} / 空格`,
            screenX: proj.x,
            screenY: proj.y,
            tone: 'warm',
            visible: proj.visible,
          });
        } else if (node.kind === 'act_exit_door' && d <= 520) {
          const exitLabel =
            this.level.actId === 'act1a'
              ? '走进走廊 →'
              : this.level.actId === 'act4a'
                ? '进入赛场 →'
                : '走向出口 →';
          const proj = this.renderer.projectWorldToScreen(node.pos, 2.45);
          bubbles.push({
            id: `node_${node.id}`,
            text: exitLabel,
            screenX: proj.x,
            screenY: proj.y,
            tone: 'warm',
            visible: proj.visible,
          });
        } else if ((node.kind === 'act1_opt' || node.kind === 'act2_opt') && d <= 195) {
          const proj = this.renderer.projectWorldToScreen(node.pos, 1.08);
          bubbles.push({
            id: `node_${node.id}`,
            text: `${node.label ?? '互动'} · 长按 ${lKey} / 空格`,
            screenX: proj.x,
            screenY: proj.y,
            tone: 'warm',
            visible: proj.visible,
          });
        } else if (node.kind === 'act4_ta_window' && !this.act4TaDeparted && d <= 185) {
          const proj = this.renderer.projectWorldToScreen(node.pos, 1.25);
          bubbles.push({
            id: `node_${node.id}`,
            text: `长按 ${lKey} / 空格 告别`,
            screenX: proj.x,
            screenY: proj.y,
            tone: 'warm',
            visible: proj.visible,
          });
        } else if (
          node.kind === 'act4_final_door' &&
          this.level.actId === 'act4b' &&
          (this.act4.phase === 'stage1' ||
            this.act4.phase === 'stage2' ||
            this.act4.phase === 'final_window') &&
          d <= 290
        ) {
          const proj = this.renderer.projectWorldToScreen(node.pos, 1.55);
          bubbles.push({
            id: `node_${node.id}`,
            text: this.act4.phase === 'final_window' ? `长按 ${lKey} / 空格` : `到门前长按 ${lKey} / 空格 撞门`,
            screenX: proj.x,
            screenY: proj.y,
            tone: 'warm',
            visible: proj.visible,
          });
        }
      }

      // Request Box carry-vs-reject signifiers (makes Act 1B small box & Act 3 Roommate dilemma 100% clear!)
      for (const box of this.level.boxes) {
        if (box.state === 'waiting' && dist(this.player.pos, box.pos) <= 195) {
          const proj = this.renderer.projectWorldToScreen(box.pos, 0.92);
          bubbles.push({
            id: `box_act_${box.id}`,
            text: box.heavy
              ? `按住 ${sKey} 帮搬（反方向） / 长按 ${lKey} 推开`
              : `按住 ${sKey} 顺手帮递`,
            screenX: proj.x,
            screenY: proj.y,
            tone: box.heavy ? 'warm' : 'cold',
            visible: proj.visible,
          });
        } else if (box.state === 'carried') {
          const proj = this.renderer.projectWorldToScreen(box.dropTarget, 2.05);
          bubbles.push({
            id: `box_drop_${box.id}`,
            text: box.heavy ? `按住 ${sKey} 送到左侧楼下` : `按住 ${sKey} 送到蓝色光圈`,
            screenX: proj.x,
            screenY: proj.y,
            tone: 'cold',
            visible: proj.visible,
          });
        }
      }

      // Act 3 post-reject sprint signifier toward narrowing East Opportunity Door
      if (
        this.level.actId === 'act3' &&
        this.act3.roommateState === 'rejected' &&
        !this.act3.doorClosed &&
        this.act3.outcome === 'pending'
      ) {
        const oppDoor = this.level.nodes.find((n) => n.kind === 'act3_opportunity_door');
        if (oppDoor) {
          const proj = this.renderer.projectWorldToScreen(oppDoor.pos, 2.2);
          bubbles.push({
            id: 'act3_sprint_hint',
            text: '冲向正在合拢的门 →',
            screenX: proj.x,
            screenY: proj.y,
            tone: 'warm',
            visible: proj.visible,
          });
        }
      }

      // Forced spotlight & Stealth teach hints
      if (this.act1CallActive) {
        const proj = this.renderer.projectWorldToScreen(this.player.pos, 2.08);
        bubbles.push({
          id: 'act1_call_hint',
          text: `隐身失灵 · 长按 ${lKey} / 空格 坚持答完`,
          screenX: proj.x,
          screenY: proj.y,
          tone: 'warm',
          visible: proj.visible,
        });
      } else if (this.act2StageActive) {
        const proj = this.renderer.projectWorldToScreen(this.player.pos, 2.08);
        bubbles.push({
          id: 'act2_stage_hint',
          text: `隐身失灵 · 长按 ${lKey} / 空格`,
          screenX: proj.x,
          screenY: proj.y,
          tone: 'sting',
          visible: proj.visible,
        });
      } else if (this.level.actId === 'act1b' && this.player.pos.y > 140 && !this.player.stealthed) {
        const proj = this.renderer.projectWorldToScreen(this.player.pos, 2.04);
        bubbles.push({
          id: 'act1b_stealth_hint',
          text: `按住 ${sKey} / 右键 隐身躲红光`,
          screenX: proj.x,
          screenY: proj.y,
          tone: 'cold',
          visible: proj.visible,
        });
      }

      for (const tb of this.transientBubbles) {
        const proj = this.renderer.projectWorldToScreen(tb.pos, 1.85);
        bubbles.push({
          id: tb.id,
          text: tb.text,
          screenX: proj.x,
          screenY: proj.y,
          tone: tb.tone,
          visible: proj.visible,
        });
      }

      this.ui.updateBubbles(bubbles);
    }

    if (this.debugEnabled) {
      this.ui.updateDebugMeta({
        actId: this.level.actId,
        crackCount: this.ledger.count,
        crackIds: this.ledger.log.map((e) => e.event_id),
        lightPower: this.player.lightPower,
        bond: this.roommateBond,
        phase: this.level.actId === 'act4b' ? this.act4.phase : this.level.actId === 'act3' ? this.act3.outcome : 'active',
        gazeCount: this.player.gazeCount,
      });
    }
  }

  public dispose(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.input.dispose();
  }
}
