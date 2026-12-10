import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { EmailField } from '../components/EmailField';
import { FormFooter } from '../components/FormFooter';
import { LogoMark } from '../components/LogoMark';
import { PasswordField } from '../components/PasswordField';
import { useAccount } from '../data/account/context';
import { signInSchema } from '../domain/schemas';
import { useFormSave } from '../hooks/useFormSave';
import { formText } from '../lib/forms';

export function Login() {
  const navigate = useNavigate();
  const { account, state } = useAccount();
  const { errors, saving, submit } = useFormSave();

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Local mode: nobody signs in, the data is on this phone.
    if (state.status === 'local') return navigate('/fincas');
    const text = formText(event.currentTarget);
    const input = { email: text('email'), password: text('password') };
    void submit(
      signInSchema,
      input,
      () => account.signIn(input.email.trim(), input.password),
      'No se ha podido entrar. Inténtalo otra vez.',
    );
  }

  return (
    <div className="app login">
      <div className="login__brand">
        <div className="app-icon" style={{ width: 72, height: 72, borderRadius: 22 }}>
          <LogoMark size={52} drop="var(--cream)" leaf="var(--olive-600)" />
        </div>
        <h1 className="wordmark">Savia</h1>
        <p className="muted" style={{ fontSize: 14, textAlign: 'center' }}>
          Gestión de las fincas de la familia
        </p>
      </div>

      <form className="login__form" onSubmit={signIn} noValidate>
        <EmailField error={errors.email} />
        <PasswordField error={errors.password} />
        <Link to="/recuperar" className="text-link">
          ¿Has olvidado la contraseña?
        </Link>
        <FormFooter label="Entrar" savingLabel="Entrando…" saving={saving} error={errors.form} inline />
        <div className="muted" style={{ textAlign: 'center' }}>
          o
        </div>
        <ButtonLink to="/unirse" variant="outline">
          Entrar con código de invitación
        </ButtonLink>
      </form>

      <div className="login__footer">
        ¿Primera vez?{' '}
        <Link to="/registro" className="text-link">
          Crear cuenta
        </Link>
      </div>
    </div>
  );
}
