import type { Direction } from './spatial';

/**
 * Controller support through the standard Gamepad API: d-pad and left stick
 * move focus, the primary face button activates, the secondary goes back.
 */

export interface GamepadHandlers {
  onNav: (direction: Direction) => void;
  onActivate: () => void;
  onBack: () => void;
}

const DIRECTION_BUTTONS: Array<[number, Direction]> = [
  [12, 'up'],
  [13, 'down'],
  [14, 'left'],
  [15, 'right'],
];

const AXIS_THRESHOLD = 0.55;
const FIRST_REPEAT_MS = 340;
const REPEAT_MS = 130;

function readPad(): Gamepad | null {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return null;
  const pads = navigator.getGamepads();
  if (!pads) return null;
  for (const pad of Array.from(pads)) {
    if (pad && pad.connected) return pad;
  }
  return null;
}

function markPad(): void {
  document.documentElement.dataset.pad = 'true';
}

export function installGamepad(handlers: GamepadHandlers, isEnabled: () => boolean): () => void {
  let frame = 0;
  let heldDirection: Direction | null = null;
  let nextRepeat = 0;
  const previous: Record<number, boolean> = { 0: false, 1: false };

  const loop = (): void => {
    frame = window.requestAnimationFrame(loop);
    if (!isEnabled()) return;

    const pad = readPad();
    if (!pad) return;
    const now = performance.now();

    let direction: Direction | null = null;
    for (const [index, value] of DIRECTION_BUTTONS) {
      if (pad.buttons[index]?.pressed) {
        direction = value;
        break;
      }
    }

    if (!direction && pad.axes.length >= 2) {
      const x = pad.axes[0] ?? 0;
      const y = pad.axes[1] ?? 0;
      if (Math.abs(x) > AXIS_THRESHOLD || Math.abs(y) > AXIS_THRESHOLD) {
        direction =
          Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
      }
    }

    if (direction) {
      if (direction !== heldDirection) {
        heldDirection = direction;
        nextRepeat = now + FIRST_REPEAT_MS;
        markPad();
        handlers.onNav(direction);
      } else if (now >= nextRepeat) {
        nextRepeat = now + REPEAT_MS;
        markPad();
        handlers.onNav(direction);
      }
    } else {
      heldDirection = null;
    }

    const actions: Array<[number, () => void]> = [
      [0, handlers.onActivate],
      [1, handlers.onBack],
    ];
    for (const [index, run] of actions) {
      const pressed = Boolean(pad.buttons[index]?.pressed);
      if (pressed && !previous[index]) {
        markPad();
        run();
      }
      previous[index] = pressed;
    }
  };

  frame = window.requestAnimationFrame(loop);
  return () => window.cancelAnimationFrame(frame);
}

/** Activate whatever has focus, the way a controller's cross button should. */
export function activateFocused(): void {
  const element = document.activeElement;
  if (!(element instanceof HTMLElement)) return;
  if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') return;
  element.click();
}
