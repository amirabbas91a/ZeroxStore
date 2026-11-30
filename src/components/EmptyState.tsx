import type { ReactNode } from 'react';
import { Chip } from './Chip';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  /** A quieter variant for in-panel empties, such as an empty queue preview. */
  compact?: boolean;
}

export function EmptyState({ icon, title, description, action, compact = false }: EmptyStateProps) {
  return (
    <div className={`empty-state${compact ? ' empty-state-compact' : ''}`} role="status">
      {icon ? <div className="empty-state-icon">{icon}</div> : null}
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-text">{description}</p>
      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  );
}

/** The standing reminder that nothing here transfers a file. */
export function DemoNotice({ children }: { children?: ReactNode }) {
  return (
    <div className="demo-notice" role="note">
      <Chip tone="warn">Demo</Chip>
      <p>
        {children ??
          'This catalog is sample data and every download is a simulation. No file is transferred and no installer is produced.'}
      </p>
    </div>
  );
}
