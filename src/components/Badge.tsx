import type { ReactNode } from 'react';

type BadgeProps = { tone?: 'ok' | 'young' | 'sick'; large?: boolean; children: ReactNode };

export function Badge({ tone = 'ok', large, children }: BadgeProps) {
  return <span className={`badge badge--${tone}${large ? ' badge--lg' : ''}`}>{children}</span>;
}
