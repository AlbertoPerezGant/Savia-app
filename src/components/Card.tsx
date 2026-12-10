import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../lib/cx';

type CardProps = {
  tone?: 'default' | 'highlight' | 'warning';
  /** Less padding, for list items. */
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function Card({ tone = 'default', compact, className, style, children }: CardProps) {
  return (
    <div
      className={cx('card', tone !== 'default' && `card--${tone}`, compact && 'card--compact', className)}
      style={style}
      role={tone === 'warning' ? 'status' : undefined}
    >
      {children}
    </div>
  );
}
