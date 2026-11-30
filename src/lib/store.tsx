import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { getItem } from './catalog';

export interface AppSettings {
  motion: 'full' | 'reduced';
  glass: 'full' | 'soft';
  density: 'comfortable' | 'compact';
  textSize: 'default' | 'large';
  controller: boolean;
}

export type QueueState = 'queued' | 'active' | 'paused' | 'complete';

export interface QueueJob {
  id: string;
  itemId: string;
  state: QueueState;
  /** Bytes the demo has animated through, never a real transfer. */
  received: number;
  total: number;
  rate: number;
  addedAt: number;
}

export interface AppState {
  library: string[];
  queue: QueueJob[];
  settings: AppSettings;
}

export type Action =
  | { type: 'library/toggle'; id: string }
  | { type: 'library/remove'; id: string }
  | { type: 'library/clear' }
  | { type: 'queue/add'; id: string }
  | { type: 'queue/pause'; id: string }
  | { type: 'queue/resume'; id: string }
  | { type: 'queue/remove'; id: string }
  | { type: 'queue/clearFinished' }
  | { type: 'queue/clear' }
  | { type: 'queue/tick'; dt: number }
  | { type: 'settings/patch'; patch: Partial<AppSettings> }
  | { type: 'state/reset' };

const STORAGE_KEY = 'zeroxstore.web.v2';

/** Every demo transfer is paced to finish in roughly this long. */
const DEMO_TRANSFER_SECONDS = 8;
const MIN_DEMO_RATE = 180_000;

export const QUEUE_STATE_LABEL: Record<QueueState, string> = {
  queued: 'Queued',
  active: 'Demo transferring',
  paused: 'Paused',
  complete: 'Demo complete',
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function defaultSettings(): AppSettings {
  return {
    motion: prefersReducedMotion() ? 'reduced' : 'full',
    glass: 'full',
    density: 'comfortable',
    textSize: 'default',
    controller: true,
  };
}

function defaultState(): AppState {
  return { library: [], queue: [], settings: defaultSettings() };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function updateJob(state: AppState, id: string, update: (job: QueueJob) => QueueJob): AppState {
  let changed = false;
  const queue = state.queue.map((job) => {
    if (job.id !== id) return job;
    const next = update(job);
    if (next !== job) changed = true;
    return next;
  });
  return changed ? { ...state, queue } : state;
}

/**
 * The demo transfer engine: at most one job advances at a time, so "queued"
 * means something. Progress is pacing, not bytes over a network.
 */
function tickQueue(state: AppState, dt: number): AppState {
  if (dt <= 0 || state.queue.length === 0) return state;

  let queue = state.queue;
  if (!queue.some((job) => job.state === 'active')) {
    const nextIndex = queue.findIndex((job) => job.state === 'queued');
    if (nextIndex === -1) return state;
    queue = queue.map((job, index): QueueJob => (index === nextIndex ? { ...job, state: 'active' } : job));
  }

  const advanced = queue.map((job): QueueJob => {
    if (job.state !== 'active') return job;
    const rate = Math.max(job.total / DEMO_TRANSFER_SECONDS, MIN_DEMO_RATE);
    const received = Math.min(job.total, job.received + rate * dt);
    if (received >= job.total) {
      return { ...job, received: job.total, rate, state: 'complete' };
    }
    return { ...job, received, rate };
  });

  return { ...state, queue: advanced };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'library/toggle': {
      const has = state.library.includes(action.id);
      return {
        ...state,
        library: has ? state.library.filter((id) => id !== action.id) : [action.id, ...state.library],
      };
    }
    case 'library/remove': {
      const library = state.library.filter((id) => id !== action.id);
      return library.length === state.library.length ? state : { ...state, library };
    }
    case 'library/clear':
      return state.library.length === 0 ? state : { ...state, library: [] };
    case 'queue/add': {
      if (state.queue.some((job) => job.itemId === action.id)) return state;
      const item = getItem(action.id);
      if (!item) return state;
      const job: QueueJob = {
        id: `job-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        itemId: item.id,
        state: 'queued',
        received: 0,
        total: item.sizeBytes,
        rate: 0,
        addedAt: Date.now(),
      };
      return { ...state, queue: [...state.queue, job] };
    }
    case 'queue/pause':
      return updateJob(state, action.id, (job) =>
        job.state === 'active' || job.state === 'queued' ? { ...job, state: 'paused', rate: 0 } : job,
      );
    case 'queue/resume':
      return updateJob(state, action.id, (job) => (job.state === 'paused' ? { ...job, state: 'queued' } : job));
    case 'queue/remove': {
      const queue = state.queue.filter((job) => job.id !== action.id);
      return queue.length === state.queue.length ? state : { ...state, queue };
    }
    case 'queue/clearFinished': {
      const queue = state.queue.filter((job) => job.state !== 'complete');
      return queue.length === state.queue.length ? state : { ...state, queue };
    }
    case 'queue/clear':
      return state.queue.length === 0 ? state : { ...state, queue: [] };
    case 'queue/tick':
      return tickQueue(state, action.dt);
    case 'settings/patch':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'state/reset':
      return { library: [], queue: [], settings: state.settings };
    default:
      return state;
  }
}

function sanitizeJob(value: unknown): QueueJob | null {
  if (!isRecord(value) || typeof value.itemId !== 'string') return null;
  const item = getItem(value.itemId);
  if (!item) return null;
  const rawState = typeof value.state === 'string' ? value.state : 'queued';
  // A job left "active" when the tab closed resumes as queued.
  const nextState: QueueState = rawState === 'paused' || rawState === 'complete' ? rawState : 'queued';
  const received =
    typeof value.received === 'number' && Number.isFinite(value.received)
      ? Math.max(0, Math.min(value.received, item.sizeBytes))
      : 0;
  return {
    id: typeof value.id === 'string' ? value.id : `job-${item.id}`,
    itemId: item.id,
    state: nextState === 'complete' && received < item.sizeBytes ? 'queued' : nextState,
    received,
    total: item.sizeBytes,
    rate: 0,
    addedAt: typeof value.addedAt === 'number' ? value.addedAt : Date.now(),
  };
}

function mergeSettings(input: Record<string, unknown>, base: AppSettings): AppSettings {
  return {
    motion: input.motion === 'reduced' || input.motion === 'full' ? input.motion : base.motion,
    glass: input.glass === 'soft' || input.glass === 'full' ? input.glass : base.glass,
    density: input.density === 'compact' || input.density === 'comfortable' ? input.density : base.density,
    textSize: input.textSize === 'large' || input.textSize === 'default' ? input.textSize : base.textSize,
    controller: typeof input.controller === 'boolean' ? input.controller : base.controller,
  };
}

function loadState(): AppState {
  const fallback = defaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return fallback;

    const library = Array.isArray(parsed.library)
      ? Array.from(
          new Set(
            parsed.library.filter((id): id is string => typeof id === 'string' && Boolean(getItem(id))),
          ),
        )
      : fallback.library;

    const queue = Array.isArray(parsed.queue)
      ? parsed.queue
          .map(sanitizeJob)
          .filter((job): job is QueueJob => job !== null)
      : fallback.queue;

    const settings = isRecord(parsed.settings)
      ? mergeSettings(parsed.settings, fallback.settings)
      : fallback.settings;

    return { library, queue, settings };
  } catch {
    return fallback;
  }
}

function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage may be unavailable; the session still works in memory */
  }
}

export interface ToastMessage {
  id: number;
  message: string;
}

interface AppApi {
  state: AppState;
  dispatch: Dispatch<Action>;
  toast: ToastMessage | null;
  notify: (message: string) => void;
}

const AppContext = createContext<AppApi | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  // Persist, lightly debounced so the demo's progress ticks do not hammer storage.
  useEffect(() => {
    const timer = window.setTimeout(() => saveState(state), 500);
    return () => window.clearTimeout(timer);
  }, [state]);

  // The demo transfer engine.
  useEffect(() => {
    let last = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const timer = window.setInterval(() => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const dt = Math.min((now - last) / 1000, 1.5);
      last = now;
      if (document.visibilityState === 'hidden') return;
      dispatch({ type: 'queue/tick', dt });
    }, 400);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = state.settings.motion;
    root.dataset.glass = state.settings.glass;
    root.dataset.density = state.settings.density;
    root.dataset.text = state.settings.textSize;
  }, [state.settings.motion, state.settings.glass, state.settings.density, state.settings.textSize]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const value = useMemo<AppApi>(() => ({ state, dispatch, toast, notify }), [state, toast, notify]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppApi {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}

export function queueJobFor(state: AppState, itemId: string): QueueJob | undefined {
  return state.queue.find((job) => job.itemId === itemId);
}

export interface QueueStats {
  active: number;
  paused: number;
  queued: number;
  complete: number;
  savedBytes: number;
}

export function queueStats(state: AppState): QueueStats {
  const stats: QueueStats = { active: 0, paused: 0, queued: 0, complete: 0, savedBytes: 0 };
  for (const job of state.queue) {
    if (job.state === 'active') stats.active += 1;
    else if (job.state === 'paused') stats.paused += 1;
    else if (job.state === 'queued') stats.queued += 1;
    else stats.complete += 1;
    stats.savedBytes += job.received;
  }
  return stats;
}
