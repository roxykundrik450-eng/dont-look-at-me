import type { GameConfig } from '../config';
import type { ActId, AccessibilitySettings, KeyBindings, SceneEchoTag } from '../core/types';
import { formatKeyCode } from '../engine/InputManager';

export interface WorldBubbleView {
  id: string;
  text: string;
  screenX: number;
  screenY: number;
  tone: 'neutral' | 'warm' | 'cold' | 'sting';
  visible: boolean;
}

export interface OverlayCallbacks {
  onStartGame: () => void;
  onReplayGame: () => void;
  onResumeGame: () => void;
  onTogglePause: () => void;
  onSettingsChange: (patch: Partial<AccessibilitySettings>) => void;
  onStartRebind: (
    target: 'stealth' | 'light',
    done: (code: string | null, reason?: string) => void
  ) => void;
  onDebugJump?: (target: string) => void;
  onDebugConfigChange?: (key: keyof GameConfig, value: number) => void;
  onDebugAudioTest?: (kind: 'buried' | 'finale' | 'epilogue' | SceneEchoTag | 'door_narrow' | 'door_full') => void;
}

/**
 * Strictly ZERO-numeric-HUD UI Overlay:
 * - No HP bar, brightness %, courage score, crack counter, or Good/Bad ending label!
 * - Houses title screen, projected diegetic micro-bubbles, Act 4 arena 05:00 clock,
 *   calm fullscreen intertitles, minimal credits, Accessibility Pause menu, and opt-in ?debug=1 panel.
 */
export class OverlayUI {
  private root: HTMLElement;
  private titleEl: HTMLElement;
  private pauseBtnEl: HTMLButtonElement;
  private actWhisperEl: HTMLElement;
  private clockEl: HTMLElement;
  private bubbleLayerEl: HTMLElement;
  private actionWhisperEl: HTMLElement;
  private intertitleEl: HTMLElement;
  private intertitleTextEl: HTMLElement;
  private creditsEl: HTMLElement;
  private creditsContentEl: HTMLElement;
  private pauseModalEl: HTMLElement;
  private stealthKeyBtn: HTMLButtonElement;
  private lightKeyBtn: HTMLButtonElement;
  private rebindNoteEl: HTMLElement;
  private debugMetaEl: HTMLElement | null = null;
  private bubbleNodes = new Map<string, HTMLElement>();
  private whisperTimeout: number | null = null;

  constructor(
    root: HTMLElement,
    settings: AccessibilitySettings,
    bindings: KeyBindings,
    config: GameConfig,
    debugEnabled: boolean,
    callbacks: OverlayCallbacks
  ) {
    this.root = root;
    this.root.innerHTML = '';

    // 1. Title Screen
    this.titleEl = document.createElement('section');
    this.titleEl.className = 'title-screen';
    this.titleEl.innerHTML = `
      <div class="title-ember" aria-hidden="true"></div>
      <h1 class="title-heading">别看我</h1>
      <p class="title-sub">按住隐身躲开目光 · 长按亮灯推开自己的门</p>
      <button type="button" class="btn-start" id="btn-start-game">走进走廊</button>
      <div class="title-controls">
        <span><kbd>WASD</kbd> / 方向键 移动</span>
        <span><kbd>${formatKeyCode(bindings.stealth)}</kbd> / 右键 隐身</span>
        <span><kbd>${formatKeyCode(bindings.light)}</kbd> / <kbd>空格</kbd> / 左键 亮灯</span>
      </div>
    `;
    this.root.appendChild(this.titleEl);
    this.titleEl.querySelector('#btn-start-game')?.addEventListener('click', (e) => {
      (e.currentTarget as HTMLElement | null)?.blur();
      this.titleEl.classList.add('hidden');
      callbacks.onStartGame();
    });

    // 2. Act whisper (top-left quiet poetic title, fades cleanly away)
    this.actWhisperEl = document.createElement('div');
    this.actWhisperEl.className = 'act-whisper';
    this.root.appendChild(this.actWhisperEl);

    // 3. Subtle Pause trigger (hidden during Finale Reveal & Epilogue!)
    this.pauseBtnEl = document.createElement('button');
    this.pauseBtnEl.type = 'button';
    this.pauseBtnEl.className = 'pause-trigger hidden';
    this.pauseBtnEl.textContent = 'ESC · 设置';
    this.pauseBtnEl.addEventListener('click', () => callbacks.onTogglePause());
    this.root.appendChild(this.pauseBtnEl);

    // 4. Act 4B Arena 05:00 Clock (strictly hidden outside arena countdown)
    this.clockEl = document.createElement('div');
    this.clockEl.className = 'arena-clock';
    this.clockEl.textContent = '05:00';
    this.root.appendChild(this.clockEl);

    // 5. Projected micro-bubble container (reserved for natural human spoken anchors!)
    this.bubbleLayerEl = document.createElement('div');
    this.bubbleLayerEl.className = 'bubble-layer';
    this.root.appendChild(this.bubbleLayerEl);

    // 5b. Quiet bottom-margin factual control whisper (zero numeric HUD, never overlaps 3D characters!)
    this.actionWhisperEl = document.createElement('div');
    this.actionWhisperEl.className = 'action-whisper';
    this.root.appendChild(this.actionWhisperEl);

    // 6. Calm fullscreen intertitle (Act 3 settlements)
    this.intertitleEl = document.createElement('div');
    this.intertitleEl.className = 'intertitle-layer';
    this.intertitleTextEl = document.createElement('p');
    this.intertitleTextEl.className = 'intertitle-text';
    this.intertitleEl.appendChild(this.intertitleTextEl);
    this.root.appendChild(this.intertitleEl);

    // 7. Minimalist Credits (ZERO score / rating / crack count!)
    this.creditsEl = document.createElement('div');
    this.creditsEl.className = 'credits-layer';
    this.creditsContentEl = document.createElement('div');
    this.creditsContentEl.className = 'credits-content';
    this.creditsContentEl.innerHTML = `
      <p class="credits-title">别看我</p>
      <p class="credits-line">Don't Look At Me</p>
      <p class="credits-line" style="margin-top: 18px;">谢谢你走完这一程</p>
      <button type="button" class="btn-replay" id="btn-replay-game">重新走一遍</button>
    `;
    this.creditsEl.appendChild(this.creditsContentEl);
    this.root.appendChild(this.creditsEl);
    this.creditsEl.querySelector('#btn-replay-game')?.addEventListener('click', () => {
      callbacks.onReplayGame();
    });

    // 8. Pause & Accessibility Menu (D-015)
    this.pauseModalEl = document.createElement('div');
    this.pauseModalEl.className = 'pause-modal hidden';
    this.pauseModalEl.innerHTML = `
      <div class="pause-panel" role="dialog" aria-label="暂停与无障碍设置">
        <h2>暂停与无障碍</h2>
        <div class="setting-row">
          <span>隐身按键（兼支持鼠标右键）</span>
          <button type="button" class="rebind-btn" id="rebind-stealth">${formatKeyCode(bindings.stealth)}</button>
        </div>
        <div class="setting-row">
          <span>亮灯按键（兼支持空格 / 左键）</span>
          <button type="button" class="rebind-btn" id="rebind-light">${formatKeyCode(bindings.light)}</button>
        </div>
        <div class="setting-row">
          <span>屏幕震动强度 (<span id="shake-val">${Math.round(settings.shakeScale * 100)}%</span>)</span>
          <input type="range" id="opt-shake" min="0" max="100" value="${Math.round(settings.shakeScale * 100)}" />
        </div>
        <div class="setting-row">
          <span>降低红光闪烁（改为静态斜纹）</span>
          <input type="checkbox" id="opt-reduce-flash" ${settings.reduceFlash ? 'checked' : ''} />
        </div>
        <div class="setting-row">
          <span>色弱双通道（斜线纹理 + 同心波纹）</span>
          <input type="checkbox" id="opt-colorblind" ${settings.colorblindDualChannel ? 'checked' : ''} />
        </div>
        <div class="setting-row">
          <span>听觉伏笔边角微光辅助（无剧透）</span>
          <input type="checkbox" id="opt-haptic" ${settings.audioHapticPulse ? 'checked' : ''} />
        </div>
        <div class="setting-row">
          <span>主音量 (<span id="vol-val">${Math.round(settings.masterVolume * 100)}%</span>)</span>
          <input type="range" id="opt-vol" min="0" max="100" value="${Math.round(settings.masterVolume * 100)}" />
        </div>
        <p class="rebind-note" id="rebind-note">默认已避开 Shift 粘滞键与 Ctrl 快捷键</p>
        <div class="pause-actions">
          <button type="button" class="btn-subtle" id="btn-resume-game">继续</button>
        </div>
      </div>
    `;
    this.root.appendChild(this.pauseModalEl);

    this.stealthKeyBtn = this.pauseModalEl.querySelector('#rebind-stealth') as HTMLButtonElement;
    this.lightKeyBtn = this.pauseModalEl.querySelector('#rebind-light') as HTMLButtonElement;
    this.rebindNoteEl = this.pauseModalEl.querySelector('#rebind-note') as HTMLElement;

    this.stealthKeyBtn.addEventListener('click', () => {
      this.stealthKeyBtn.classList.add('listening');
      this.rebindNoteEl.textContent = '请按下新的隐身键（Esc 取消）…';
      callbacks.onStartRebind('stealth', (code, reason) => {
        this.stealthKeyBtn.classList.remove('listening');
        if (code) {
          this.stealthKeyBtn.textContent = formatKeyCode(code);
          this.rebindNoteEl.textContent = `已将隐身键改为 ${formatKeyCode(code)}`;
        } else if (reason) {
          this.rebindNoteEl.textContent = reason;
        }
      });
    });

    this.lightKeyBtn.addEventListener('click', () => {
      this.lightKeyBtn.classList.add('listening');
      this.rebindNoteEl.textContent = '请按下新的亮灯键（Esc 取消）…';
      callbacks.onStartRebind('light', (code, reason) => {
        this.lightKeyBtn.classList.remove('listening');
        if (code) {
          this.lightKeyBtn.textContent = formatKeyCode(code);
          this.rebindNoteEl.textContent = `已将亮灯键改为 ${formatKeyCode(code)}`;
        } else if (reason) {
          this.rebindNoteEl.textContent = reason;
        }
      });
    });

    const shakeSlider = this.pauseModalEl.querySelector('#opt-shake') as HTMLInputElement;
    const shakeVal = this.pauseModalEl.querySelector('#shake-val') as HTMLElement;
    shakeSlider.addEventListener('input', () => {
      const v = Number(shakeSlider.value);
      shakeVal.textContent = `${v}%`;
      callbacks.onSettingsChange({ shakeScale: v / 100 });
    });

    const reduceFlashBox = this.pauseModalEl.querySelector('#opt-reduce-flash') as HTMLInputElement;
    reduceFlashBox.addEventListener('change', () => {
      callbacks.onSettingsChange({ reduceFlash: reduceFlashBox.checked });
    });

    const cbBox = this.pauseModalEl.querySelector('#opt-colorblind') as HTMLInputElement;
    cbBox.addEventListener('change', () => {
      callbacks.onSettingsChange({ colorblindDualChannel: cbBox.checked });
    });

    const hapticBox = this.pauseModalEl.querySelector('#opt-haptic') as HTMLInputElement;
    hapticBox.addEventListener('change', () => {
      callbacks.onSettingsChange({ audioHapticPulse: hapticBox.checked });
    });

    const volSlider = this.pauseModalEl.querySelector('#opt-vol') as HTMLInputElement;
    const volVal = this.pauseModalEl.querySelector('#vol-val') as HTMLElement;
    volSlider.addEventListener('input', () => {
      const v = Number(volSlider.value);
      volVal.textContent = `${v}%`;
      callbacks.onSettingsChange({ masterVolume: v / 100 });
    });

    this.pauseModalEl.querySelector('#btn-resume-game')?.addEventListener('click', () => {
      callbacks.onResumeGame();
    });

    // 9. Optional ?debug=1 Panel (STRICTLY NOT MOUNTED unless ?debug=1)
    if (debugEnabled) {
      this.mountDebugPanel(config, callbacks);
    }
  }

  private mountDebugPanel(config: GameConfig, callbacks: OverlayCallbacks): void {
    const panel = document.createElement('aside');
    panel.className = 'debug-panel';
    panel.id = 'debug-panel';
    panel.innerHTML = `
      <h3>DEBUG PANEL (?debug=1)</h3>
      <div class="debug-grid">
        <button class="debug-btn" data-jump="act1a">1A 空教室</button>
        <button class="debug-btn" data-jump="act1b">1B 阶梯教室</button>
        <button class="debug-btn" data-jump="act2">2 聚会社死</button>
        <button class="debug-btn" data-jump="act3">3 走廊两难</button>
        <button class="debug-btn" data-jump="act3_cold">3 冷白门内(4s)</button>
        <button class="debug-btn" data-jump="act4a">4A 走廊与TA</button>
        <button class="debug-btn" data-jump="act4b">4B 05:00赛场</button>
        <button class="debug-btn" data-jump="finale_4">终局显纹(4窄)</button>
        <button class="debug-btn" data-jump="finale_6">终局显纹(6全)</button>
        <button class="debug-btn" data-jump="finale_9">终局显纹(9满)</button>
        <button class="debug-btn" data-jump="epilogue">无提示尾声走廊</button>
      </div>
      <h3>M1b 声学盲测</h3>
      <div class="debug-grid">
        <button class="debug-btn" data-sfx="buried">埋点咔 (-16dB)</button>
        <button class="debug-btn" data-sfx="finale">终局清脆咔</button>
        <button class="debug-btn" data-sfx="act1_classroom">声碎·1幕教室</button>
        <button class="debug-btn" data-sfx="act2_party">声碎·2幕掌声</button>
        <button class="debug-btn" data-sfx="act3_corridor">声碎·3幕关门</button>
        <button class="debug-btn" data-sfx="act4_arena">声碎·4幕键盘</button>
        <button class="debug-btn" data-sfx="door_narrow">破门·窄缝吱呀</button>
        <button class="debug-btn" data-sfx="door_full">破门·全开推门</button>
      </div>
      <h3>参数实时校准</h3>
      <div id="debug-sliders"></div>
      <div class="debug-meta" id="debug-meta"></div>
    `;
    this.root.appendChild(panel);
    this.debugMetaEl = panel.querySelector('#debug-meta');

    panel.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.titleEl.classList.add('hidden');
        callbacks.onDebugJump?.(btn.dataset.jump || 'act1a');
      });
    });

    panel.querySelectorAll<HTMLButtonElement>('[data-sfx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        callbacks.onDebugAudioTest?.(
          btn.dataset.sfx as 'buried' | 'finale' | 'epilogue' | SceneEchoTag | 'door_narrow' | 'door_full'
        );
      });
    });

    const sliderDefs: Array<{ key: keyof GameConfig; label: string; min: number; max: number; step: number }> = [
      { key: 'BASE_MOVE_SPEED', label: '移速', min: 140, max: 300, step: 5 },
      { key: 'STEALTH_SPEED_MULT', label: '隐身倍率', min: 0.9, max: 1.25, step: 0.01 },
      { key: 'LIGHT_CHARGE_TIME', label: '亮灯蓄力s', min: 0.6, max: 2.2, step: 0.05 },
      { key: 'CRACK_SEED_DB_OFFSET', label: '埋点dB', min: -26, max: -4, step: 1 },
      { key: 'GAZE_EXPOSURE_STAGGER', label: '暴露硬直s', min: 0.8, max: 3.0, step: 0.1 },
    ];
    const sliderBox = panel.querySelector('#debug-sliders') as HTMLElement;
    for (const def of sliderDefs) {
      const row = document.createElement('div');
      row.className = 'debug-slider-row';
      const valSpan = document.createElement('span');
      valSpan.textContent = `${def.label}: ${config[def.key]}`;
      const input = document.createElement('input');
      input.type = 'range';
      input.min = String(def.min);
      input.max = String(def.max);
      input.step = String(def.step);
      input.value = String(config[def.key]);
      input.addEventListener('input', () => {
        const v = Number(input.value);
        valSpan.textContent = `${def.label}: ${v}`;
        callbacks.onDebugConfigChange?.(def.key, v);
      });
      row.appendChild(valSpan);
      row.appendChild(input);
      sliderBox.appendChild(row);
    }
  }

  public showTitle(): void {
    this.titleEl.classList.remove('hidden');
    this.pauseBtnEl.classList.add('hidden');
    this.hideCredits();
    this.hideIntertitle();
    this.setArenaClock(null);
    this.setActionWhisper(null);
  }

  public hideTitle(): void {
    this.titleEl.classList.add('hidden');
  }

  public setPauseButtonVisible(visible: boolean): void {
    this.pauseBtnEl.classList.toggle('hidden', !visible);
  }

  public setPaused(paused: boolean): void {
    this.pauseModalEl.classList.toggle('hidden', !paused);
  }

  public setActionWhisper(text: string | null): void {
    if (!text) {
      this.actionWhisperEl.classList.remove('visible');
      return;
    }
    if (this.actionWhisperEl.textContent !== text) {
      this.actionWhisperEl.textContent = text;
    }
    this.actionWhisperEl.classList.add('visible');
  }

  public flashActWhisper(text: string): void {
    if (!text) return;
    this.actWhisperEl.textContent = text;
    this.actWhisperEl.classList.add('visible');
    if (this.whisperTimeout !== null) {
      window.clearTimeout(this.whisperTimeout);
    }
    this.whisperTimeout = window.setTimeout(() => {
      this.actWhisperEl.classList.remove('visible');
    }, 3400);
  }

  public clearActWhisper(): void {
    if (this.whisperTimeout !== null) {
      window.clearTimeout(this.whisperTimeout);
      this.whisperTimeout = null;
    }
    this.actWhisperEl.classList.remove('visible');
  }

  public setArenaClock(formatted: string | null, urgent = false): void {
    if (!formatted) {
      this.clockEl.classList.remove('visible', 'urgent');
      return;
    }
    this.clockEl.textContent = formatted;
    this.clockEl.classList.add('visible');
    this.clockEl.classList.toggle('urgent', urgent);
  }

  public showIntertitle(text: string): void {
    this.intertitleTextEl.textContent = text;
    this.intertitleEl.classList.add('visible');
  }

  public hideIntertitle(): void {
    this.intertitleEl.classList.remove('visible');
  }

  public showCredits(instantCut: boolean): void {
    this.pauseBtnEl.classList.add('hidden');
    this.setArenaClock(null);
    this.clearBubbles();
    this.setActionWhisper(null);
    this.creditsEl.classList.toggle('instant', instantCut);
    this.creditsEl.classList.add('visible');
    this.creditsContentEl.classList.remove('shown');
    window.setTimeout(() => {
      this.creditsContentEl.classList.add('shown');
    }, instantCut ? 1200 : 500);
  }

  public hideCredits(): void {
    this.creditsEl.classList.remove('visible', 'instant');
    this.creditsContentEl.classList.remove('shown');
  }

  public updateBubbles(bubbles: WorldBubbleView[]): void {
    const activeIds = new Set<string>();
    for (const b of bubbles) {
      if (!b.visible || !b.text) continue;
      activeIds.add(b.id);
      let el = this.bubbleNodes.get(b.id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'world-bubble';
        this.bubbleLayerEl.appendChild(el);
        this.bubbleNodes.set(b.id, el);
      }
      el.textContent = b.text;
      el.className = `world-bubble ${b.tone !== 'neutral' ? b.tone : ''}`;
      el.style.left = `${Math.round(b.screenX)}px`;
      el.style.top = `${Math.round(b.screenY)}px`;
    }

    for (const [id, el] of this.bubbleNodes.entries()) {
      if (!activeIds.has(id)) {
        el.remove();
        this.bubbleNodes.delete(id);
      }
    }
  }

  public clearBubbles(): void {
    for (const el of this.bubbleNodes.values()) {
      el.remove();
    }
    this.bubbleNodes.clear();
    this.setActionWhisper(null);
  }

  public updateDebugMeta(info: {
    actId: ActId;
    crackCount: number;
    crackIds: string[];
    lightPower: number;
    bond: string;
    phase: string;
    gazeCount: number;
  }): void {
    if (!this.debugMetaEl) return;
    this.debugMetaEl.innerHTML = `
      Act: ${info.actId} (${info.phase})<br/>
      Cracks: ${info.crackCount}/9 [${info.crackIds.join(', ')}]<br/>
      LightPower: ${info.lightPower.toFixed(2)} | Gazes: ${info.gazeCount}<br/>
      Roommate: ${info.bond}
    `;
  }
}
