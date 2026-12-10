import type { CSSProperties, ReactNode } from 'react';

type CardProps = {
  tone?: 'default' | 'highlight' | 'warning';
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function Card({ tone = 'default', className, style, children }: CardProps) {
  const classes = ['card', tone !== 'default' && `card--${tone}`, className].filter(Boolean).join(' ');
  return (
    <div className={classes} style={style} role={tone === 'warning' ? 'status' : undefined}>
      {children}
    </div>
  );
}
