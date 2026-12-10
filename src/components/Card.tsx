import type { CSSProperties, ReactNode } from 'react';

type CardProps = {
  tone?: 'default' | 'highlight' | 'warning';
  /** Less padding, for list items. */
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function Card({ tone = 'default', compact, className, style, children }: CardProps) {
  const classes = ['card', tone !== 'default' && `card--${tone}`, compact && 'card--compact', className]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={classes} style={style} role={tone === 'warning' ? 'status' : undefined}>
      {children}
    </div>
  );
}
