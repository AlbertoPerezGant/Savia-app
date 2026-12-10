import type { ReactNode } from 'react';
import { cx } from '../lib/cx';

type BadgeProps = { tone?: 'ok' | 'young' | 'sick'; large?: boolean; children: ReactNode };

export function Badge({ tone = 'ok', large, children }: BadgeProps) {
  return <span className={cx('badge', `badge--${tone}`, large && 'badge--lg')}>{children}</span>;
}
