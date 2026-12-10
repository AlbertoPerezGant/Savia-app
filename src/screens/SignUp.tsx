import { useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { AuthPage } from '../components/AuthPage';
import { Card } from '../components/Card';
import { EmailField } from '../components/EmailField';
import { Field, TextInput } from '../components/Field';
import { FormFooter } from '../components/FormFooter';
import { InviteCodeField } from '../components/InviteCodeField';
import { PasswordField } from '../components/PasswordField';
import { useAccount } from '../data/account/context';
import { joinSignUpSchema, signUpSchema } from '../domain/schemas';
import { useFormSave } from '../hooks/useFormSave';
import { formText } from '../lib/forms';

/** Create an account with a new household at /registro, or joining one with a code at /unirse. */
export function SignUp() {
  const join = useLocation().pathname === '/unirse';
  const { account } = useAccount();
  const { errors, saving, submit } = useFormSave();
  const [confirmEmail, setConfirmEmail] = useState(false);

  function signUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = formText(event.currentTarget);
    const person = { displayName: text('displayName'), email: text('email'), password: text('password') };
    const failure = 'No se ha podido crear la cuenta. Inténtalo otra vez.';
    // Once signed in, the account settles the household and the app opens on its own.
    const create = async (household: { name: string } | { inviteCode: string }) => {
      const signedIn = await account.signUp({
        ...person,
        displayName: person.displayName.trim(),
        email: person.email.trim(),
        household,
      });
      setConfirmEmail(!signedIn);
    };
    if (join) {
      const input = { ...person, inviteCode: text('inviteCode') };
      void submit(joinSignUpSchema, input, () => create({ inviteCode: input.inviteCode }), failure);
    } else {
      const input = { ...person, householdName: text('householdName') };
      void submit(signUpSchema, input, () => create({ name: input.householdName.trim() }), failure);
    }
  }

  return (
    <AuthPage title={join ? 'Entrar con código' : 'Crear cuenta'} back={{ to: '/', label: 'Entrar' }} onSubmit={signUp}>
      {join ? (
        <InviteCodeField error={errors.inviteCode} />
      ) : (
        <Field id="householdName" label="Nombre de la familia" error={errors.householdName}>
          <TextInput id="householdName" name="householdName" autoComplete="off" placeholder="Familia del Collado" />
        </Field>
      )}
      <Field id="displayName" label="Tu nombre" error={errors.displayName}>
        <TextInput
          id="displayName"
          name="displayName"
          autoComplete="given-name"
          placeholder="Como te llama la familia"
        />
      </Field>
      <EmailField error={errors.email} />
      <PasswordField isNew error={errors.password} />
      <p className="muted">
        {join
          ? 'Te lo da quien administra la familia en Savia, desde Ajustes. Sirve una vez y caduca en 7 días.'
          : 'Serás quien administra la familia: después podrás invitar a los demás desde Ajustes.'}
      </p>
      <FormFooter
        label={join ? 'Crear cuenta y unirme' : 'Crear cuenta'}
        savingLabel="Creando…"
        saving={saving}
        error={errors.form}
        inline
      />
      {confirmEmail && (
        <Card tone="highlight" compact>
          Te hemos enviado un correo para confirmar la cuenta. Ábrelo en este móvil y después entra con tu contraseña.
        </Card>
      )}
    </AuthPage>
  );
}
