import type { FormEventHandler, ReactNode } from 'react';
import { PageTitle } from './PageTitle';

type AuthPageProps = {
  title: string;
  back?: { to: string; label: string };
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
};

/** The account screens outside the app (create account, join, reset password): a title over a form. */
export function AuthPage({ title, back, onSubmit, children }: AuthPageProps) {
  return (
    <div className="app login">
      <PageTitle title={title} back={back} />
      <form className="login__form login__form--tight" onSubmit={onSubmit} noValidate>
        {children}
      </form>
    </div>
  );
}
