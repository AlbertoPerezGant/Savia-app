import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

type Variant = 'primary' | 'outline' | 'dashed';

const classFor = (variant: Variant, small?: boolean, extra?: string) =>
  ['button', `button--${variant}`, small && 'button--small', extra].filter(Boolean).join(' ');

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; small?: boolean };

export function Button({ variant = 'primary', small, className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={classFor(variant, small, className)} {...rest} />;
}

type ButtonLinkProps = LinkProps & { variant?: Variant; small?: boolean };

/** Looks like a button, navigates like a link. */
export function ButtonLink({ variant = 'primary', small, className, ...rest }: ButtonLinkProps) {
  return <Link className={classFor(variant, small, className)} {...rest} />;
}
