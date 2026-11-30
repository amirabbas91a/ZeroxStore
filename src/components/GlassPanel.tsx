import type { ElementType, ReactNode } from 'react';

interface GlassPanelProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  raised?: boolean;
  sunken?: boolean;
  accent?: boolean;
  id?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
}

export function GlassPanel({
  children,
  as: Tag = 'div',
  className,
  raised = false,
  sunken = false,
  accent = false,
  ...rest
}: GlassPanelProps) {
  const classes = [
    'glass',
    raised ? 'glass-raised' : '',
    sunken ? 'glass-sunken' : '',
    accent ? 'glass-accent' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
