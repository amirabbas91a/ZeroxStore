/**
 * Directional focus movement for keyboards and gamepads.
 *
 * Focus is moved on the real DOM rather than painted with a cursor, so screen
 * readers and the browser's own controls always agree with what is highlighted.
 */

export type Direction = 'up' | 'down' | 'left' | 'right';

const NAV_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function isVisible(element: Element): element is HTMLElement {
  if (!(element instanceof HTMLElement)) return false;
  if (element.dataset.nav === 'off' || element.hidden) return false;
  if (element.closest('[aria-hidden="true"]')) return false;
  const style = window.getComputedStyle(element);
  if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return false;
  const rect = element.getBoundingClientRect();
  return rect.width > 1 && rect.height > 1;
}

export function navElements(): HTMLElement[] {
  return Array.from(document.querySelectorAll(NAV_SELECTOR)).filter(isVisible);
}

function centre(rect: DOMRect): { x: number; y: number } {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/**
 * Move focus to the best candidate in `direction`, scored by distance along the
 * axis pressed plus a penalty for drifting sideways, so a grid reads naturally.
 */
export function moveFocus(direction: Direction): boolean {
  const items = navElements();
  if (items.length === 0) return false;

  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const current = active && items.includes(active) ? active : null;

  if (!current) {
    items[0].focus();
    return true;
  }

  const from = centre(current.getBoundingClientRect());
  let best: { element: HTMLElement; score: number } | null = null;

  for (const element of items) {
    if (element === current) continue;
    const target = centre(element.getBoundingClientRect());
    const dx = target.x - from.x;
    const dy = target.y - from.y;

    let primary = 0;
    let secondary = 0;
    switch (direction) {
      case 'right':
        if (dx <= 2) continue;
        primary = dx;
        secondary = Math.abs(dy);
        break;
      case 'left':
        if (dx >= -2) continue;
        primary = -dx;
        secondary = Math.abs(dy);
        break;
      case 'down':
        if (dy <= 2) continue;
        primary = dy;
        secondary = Math.abs(dx);
        break;
      case 'up':
        if (dy >= -2) continue;
        primary = -dy;
        secondary = Math.abs(dx);
        break;
    }

    // Elements roughly in line with the press win; wide drifts are penalised hard.
    const drift = Math.min(secondary / primary, 4);
    const score = primary + secondary * (0.55 + drift * 1.1);
    if (!best || score < best.score) best = { element, score };
  }

  if (!best) return false;
  best.element.focus();
  best.element.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' });
  return true;
}

/** Move focus to a screen's heading after a route change, for assistive tech. */
export function focusHeading(): void {
  const heading = document.querySelector<HTMLElement>('[data-screen-heading]');
  heading?.focus({ preventScroll: true });
}

export function focusElementById(id: string): boolean {
  const element = document.getElementById(id);
  if (!element) return false;
  element.focus();
  return true;
}

export function isTextField(element: EventTarget | null): boolean {
  if (!(element instanceof HTMLElement)) return false;
  if (element.isContentEditable) return true;
  const tag = element.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

/**
 * True when something focusable already holds focus. Arrow keys only take over
 * once the user is inside the interface this way, so a visitor who has not
 * focused anything still scrolls the page normally.
 */
export function hasFocusTarget(): boolean {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return false;
  if (active === document.body || active === document.documentElement) return false;
  return active.matches(NAV_SELECTOR) || Boolean(active.closest(NAV_SELECTOR));
}
