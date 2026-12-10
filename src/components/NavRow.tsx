import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type NavRowProps = {
  to: string;
  title: ReactNode;
  subtitle?: string;
  /** Shown at the end of the row in place of the chevron, such as a status badge. */
  aside?: ReactNode;
  /** Row height in px; defaults to 48, or 60 with a subtitle. */
  height?: number;
};

/** A full-width tappable row that opens another screen. */
export function NavRow({ to, title, subtitle, aside, height }: NavRowProps) {
  return (
    <Link to={to} className="nav-row" style={{ height: height ?? (subtitle ? 60 : 48) }}>
      <span>
        {title}
        {subtitle && <span className="nav-row__subtitle">{subtitle}</span>}
      </span>
      {aside ?? (
        <span aria-hidden="true" className="nav-row__chevron">
          ›
        </span>
      )}
    </Link>
  );
}
