import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../lib/cx';

type PageTitleProps = {
  title: string;
  eyebrow?: ReactNode;
  back?: { to: string; label: string };
  aside?: ReactNode;
  /** Less space above the title, as on the section menus and back-linked screens. */
  dense?: boolean;
};

export function PageTitle({ title, eyebrow, back, aside, dense = Boolean(back) }: PageTitleProps) {
  return (
    <div className={cx('page-title', dense && 'page-title--dense')}>
      <div>
        {back && (
          <Link to={back.to} className="back-link">
            ‹ {back.label}
          </Link>
        )}
        {eyebrow && <div className="page-title__eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
      </div>
      {aside}
    </div>
  );
}
