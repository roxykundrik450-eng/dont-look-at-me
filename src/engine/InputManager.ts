import type { InputSnapshot, KeyBindings } from '../core/types';

export const FORBIDDEN_DEFAULT_KEYS = new Set([
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'ControlRight',
  'MetaLeft',
  'MetaRight',
]);

export function createDefaultKeyBindings(): KeyBindings {
  return {
    stealth: 'KeyJ',
    light: 'KeyK',
  };
}

export function formatKeyCode(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code === 'Space') return '空格';
  if (code.startsWith('Digit')) return code.slice(5);
  return code;
}

/**
 * Browser-safe input manager (D-015):
 * - Move: WASD / Arrow keys
 * - Stealth: J (or custom rebind) / Right Mouse Button
 * - Light: K (or custom rebind) / Space / Left Mouse Button
 * - NEVER defaults to Shift or Ctrl; blocks Space & Arrow page scroll!
 */
export class InputManager {
  private keys = new Set<string>();
  private leftMouseHeld = false;
  private rightMouseHeld = false;
  private prevLightHeld = false;
  private prevStealthHeld = false;
  private latchedLightPress = false;
  private latchedStealthPress = false;
  private bindings: KeyBindings;
  private onPauseToggle: () => void;
  private onAnyGesture: () => void;
  private rebindingTarget: 'stealth' | 'light' | null = null;
  private rebindCallback: ((code: string | null, reason?: string) => void) | null = null;
  private canvasEl: HTMLElement;

  constructor(
    canvasEl: HTMLElement,
    bindings: KeyBindings,
    onPauseToggle: () => void,
    onAnyGesture: () => void
  ) {
    this.canvasEl = canvasEl;
    this.bindings = { ...bindings };
    this.onPauseToggle = onPauseToggle;
    this.onAnyGesture = onAnyGesture;

    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    canvasEl.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    canvasEl.addEventListener('contextmenu', this.handleContextMenu);
  }

  public getBindings(): KeyBindings {
    return { ...this.bindings };
  }

  public startRebind(
    target: 'stealth' | 'light',
    callback: (code: string | null, reason?: string) => void
  ): void {
    this.rebindingTarget = target;
    this.rebindCallback = callback;
  }

  public cancelRebind(): void {
    this.rebindingTarget = null;
    this.rebindCallback = null;
  }

  public clearAll(): void {
    this.keys.clear();
    this.leftMouseHeld = false;
    this.rightMouseHeld = false;
    this.latchedLightPress = false;
    this.latchedStealthPress = false;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.onAnyGesture();

    // Prevent browser page scroll on Space and Arrow keys at all times (D-015)
    if (
      e.code === 'Space' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    if (this.rebindingTarget && this.rebindCallback) {
      e.preventDefault();
      if (e.code === 'Escape') {
        const cb = this.rebindCallback;
        this.cancelRebind();
        cb(null, '已取消改键');
        return;
      }
      if (FORBIDDEN_DEFAULT_KEYS.has(e.code)) {
        this.rebindCallback(null, '为避免粘滞键或关闭标签页，禁止绑定 Shift / Ctrl');
        return;
      }
      this.bindings[this.rebindingTarget] = e.code;
      const cb = this.rebindCallback;
      this.cancelRebind();
      cb(e.code);
      return;
    }

    if (e.code === 'Escape' && !e.repeat) {
      this.onPauseToggle();
      return;
    }

    if (!e.repeat) {
      if (e.code === this.bindings.light || e.code === 'Space') {
        this.latchedLightPress = true;
      }
      if (e.code === this.bindings.stealth) {
        this.latchedStealthPress = true;
      }
    }

    this.keys.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleMouseDown = (e: MouseEvent): void => {
    this.onAnyGesture();
    if (e.button === 0) {
      this.leftMouseHeld = true;
      this.latchedLightPress = true;
    }
    if (e.button === 2) {
      e.preventDefault();
      this.rightMouseHeld = true;
      this.latchedStealthPress = true;
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) this.leftMouseHeld = false;
    if (e.button === 2) this.rightMouseHeld = false;
  };

  private handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private handleBlur = (): void => {
    this.clearAll();
  };

  public poll(): InputSnapshot {
    let moveX = 0;
    let moveY = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveY -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveY += 1;

    const stealthHeld = this.keys.has(this.bindings.stealth) || this.rightMouseHeld;
    const lightHeld =
      this.keys.has(this.bindings.light) || this.keys.has('Space') || this.leftMouseHeld;

    const snapshot: InputSnapshot = {
      moveX,
      moveY,
      stealthHeld,
      lightHeld,
      lightJustPressed: this.latchedLightPress || (lightHeld && !this.prevLightHeld),
      stealthJustPressed: this.latchedStealthPress || (stealthHeld && !this.prevStealthHeld),
    };

    this.latchedLightPress = false;
    this.latchedStealthPress = false;
    this.prevLightHeld = lightHeld;
    this.prevStealthHeld = stealthHeld;
    return snapshot;
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.canvasEl.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    this.canvasEl.removeEventListener('contextmenu', this.handleContextMenu);
  }
}
