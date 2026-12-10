import { useState, type FormEvent } from 'react';
import { AuthPage } from '../components/AuthPage';
import { Card } from '../components/Card';
import { EmailField } from '../components/EmailField';
import { FormFooter } from '../components/FormFooter';
import { useAccount } from '../data/account/context';
import { emailSchema } from '../domain/schemas';
import { useFormSave } from '../hooks/useFormSave';
import { formText } from '../lib/forms';

export function ForgotPassword() {
  const { account } = useAccount();
  const { errors, saving, submit } = useFormSave();
  const [sent, setSent] = useState(false);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = { email: formText(event.currentTarget)('email') };
    void submit(
      emailSchema,
      input,
      async () => {
        await account.sendPasswordReset(input.email.trim());
        setSent(true);
      },
      'No se ha podido enviar el correo. Inténtalo otra vez.',
    );
  }

  return (
    <AuthPage title="Recuperar contraseña" back={{ to: '/', label: 'Entrar' }} onSubmit={send}>
      <p className="muted">Te enviaremos un enlace para elegir una contraseña nueva.</p>
      <EmailField error={errors.email} />
      <FormFooter label="Enviar enlace" savingLabel="Enviando…" saving={saving} error={errors.form} inline />
      {sent && (
        <Card tone="highlight" compact>
          Si hay una cuenta con ese correo, te llegará el enlace en unos minutos. Ábrelo en este móvil.
        </Card>
      )}
    </AuthPage>
  );
}
