import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type NavRowProps = {
  title: ReactNode;
  subtitle?: string;
  /** Shown at the end of the row in place of the chevron, such as a status badge. */
  aside?: ReactNode;
  /** Row height in px; defaults to 48, or 60 with a subtitle. */
  height?: number;
} & ({ to: string; onClick?: never } | { to?: never; onClick: () => void });

/** A full-width tappable row that opens another screen, or runs an action such as «Cerrar sesión». */
export function NavRow({ to, onClick, title, subtitle, aside, height }: NavRowProps) {
  const content = (
    <>
      <span>
        {title}
        {subtitle && <span className="nav-row__subtitle">{subtitle}</span>}
      </span>
      {aside ?? (
        <span aria-hidden="true" className="nav-row__chevron">
          ›
        </span>
      )}
    </>
  );
  const style = { height: height ?? (subtitle ? 60 : 48) };
  return to !== undefined ? (
    <Link to={to} className="nav-row" style={style}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className="nav-row nav-row--button" style={style}>
      {content}
    </button>
  );
}
