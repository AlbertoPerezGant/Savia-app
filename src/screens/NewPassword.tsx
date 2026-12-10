import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthPage } from '../components/AuthPage';
import { Card } from '../components/Card';
import { FormFooter } from '../components/FormFooter';
import { PasswordField } from '../components/PasswordField';
import { useAccount } from '../data/account/context';
import { newPasswordSchema } from '../domain/schemas';
import { useFormSave } from '../hooks/useFormSave';
import { formText } from '../lib/forms';

/** Where the password reset email leads: the link has already signed the person in. */
export function NewPassword() {
  const navigate = useNavigate();
  const { account, state } = useAccount();
  const { errors, saving, submit } = useFormSave();
  if (state.status === 'loading') return null;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = { password: formText(event.currentTarget)('password') };
    void submit(
      newPasswordSchema,
      input,
      async () => {
        await account.updatePassword(input.password);
        navigate('/fincas', { replace: true });
      },
      'No se ha podido cambiar la contraseña. Inténtalo otra vez.',
    );
  }

  return (
    <AuthPage title="Nueva contraseña" back={{ to: '/', label: 'Entrar' }} onSubmit={save}>
      {state.status === 'signedOut' || state.status === 'local' ? (
        <Card tone="warning" compact>
          El enlace ha caducado o ya se ha usado. Pide otro desde{' '}
          <Link to="/recuperar" className="text-link">
            «¿Has olvidado la contraseña?»
          </Link>
          .
        </Card>
      ) : (
        <>
          <PasswordField isNew label="Contraseña nueva" error={errors.password} />
          <FormFooter label="Guardar contraseña" saving={saving} error={errors.form} inline />
        </>
      )}
    </AuthPage>
  );
}
