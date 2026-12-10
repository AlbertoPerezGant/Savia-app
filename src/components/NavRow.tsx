import { Link } from 'react-router-dom';

type NavRowProps = {
  to: string;
  title: string;
  subtitle?: string;
  /** Row height in px; defaults to 48, or 60 with a subtitle. */
  height?: number;
};

/** A full-width tappable row that opens another screen. */
export function NavRow({ to, title, subtitle, height }: NavRowProps) {
  return (
    <Link to={to} className="nav-row" style={{ height: height ?? (subtitle ? 60 : 48) }}>
      <span>
        {title}
        {subtitle && <span className="nav-row__subtitle">{subtitle}</span>}
      </span>
      <span aria-hidden="true" className="nav-row__chevron">
        ›
      </span>
    </Link>
  );
}
