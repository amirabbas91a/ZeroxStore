import type { ReactNode } from 'react';

export type ChipTone = 'neutral' | 'accent' | 'good' | 'warn' | 'muted';

interface ChipProps {
  children: ReactNode;
  tone?: ChipTone;
  /** Renders a small leading dot, for status chips. */
  dot?: boolean;
  title?: string;
  className?: string;
}

export function Chip({ children, tone = 'neutral', dot = false, title, className }: ChipProps) {
  return (
    <span
      className={['chip', `chip-${tone}`, className ?? ''].filter(Boolean).join(' ')}
      title={title}
    >
      {dot ? <span className="chip-dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

interface FilterChipProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  count?: number;
  pressedLabel?: string;
}

export function FilterChip({ active, onClick, children, count, pressedLabel }: FilterChipProps) {
  return (
    <button
      type="button"
      className={`filter-chip${active ? ' is-active' : ''}`}
      onClick={onClick}
      aria-pressed={active}
      aria-label={pressedLabel}
    >
      {children}
      {typeof count === 'number' ? <span className="filter-chip-count">{count}</span> : null}
    </button>
  );
}
