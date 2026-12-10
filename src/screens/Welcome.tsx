import type { FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Field, TextInput } from '../components/Field';
import { FormFooter } from '../components/FormFooter';
import { InviteCodeField } from '../components/InviteCodeField';
import { PageTitle } from '../components/PageTitle';
import { useAccount } from '../data/account/context';
import { joinHouseholdSchema, newHouseholdSchema } from '../domain/schemas';
import { useFormSave } from '../hooks/useFormSave';
import { formText } from '../lib/forms';

/** For someone signed in who is not in a household yet: start one, or join with a code. */
export function Welcome() {
  const { account, state } = useAccount();
  const create = useFormSave();
  const join = useFormSave();
  if (state.status === 'loading') return null;
  if (state.status === 'ready') return <Navigate to="/fincas" replace />;
  if (state.status !== 'noHousehold') return <Navigate to="/" replace />;

  function createHousehold(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = formText(event.currentTarget);
    const input = { householdName: text('householdName'), displayName: text('displayName') };
    void create.submit(
      newHouseholdSchema,
      input,
      () => account.createHousehold(input.householdName.trim(), input.displayName.trim()),
      'No se ha podido crear la familia. Inténtalo otra vez.',
    );
  }

  function joinHousehold(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = formText(event.currentTarget);
    const input = { inviteCode: text('inviteCode'), displayName: text('displayName') };
    void join.submit(
      joinHouseholdSchema,
      input,
      () => account.joinHousehold(input.inviteCode, input.displayName.trim()),
      'No se ha podido entrar en la familia. Inténtalo otra vez.',
    );
  }

  return (
    <div className="app login">
      <PageTitle eyebrow={state.email} title="Bienvenida" />
      <p className="muted">Tu cuenta aún no está en ninguna familia.</p>
      {state.error && (
        <Card tone="warning" compact>
          {state.error}
        </Card>
      )}

      <h2 className="section-title section-title--flush">Unirme con un código</h2>
      <form className="login__form login__form--tight" onSubmit={joinHousehold} noValidate>
        <InviteCodeField error={join.errors.inviteCode} />
        <Field id="joinName" label="Tu nombre" error={join.errors.displayName}>
          <TextInput id="joinName" name="displayName" autoComplete="given-name" />
        </Field>
        <FormFooter label="Unirme" saving={join.saving} error={join.errors.form} inline />
      </form>

      <h2 className="section-title section-title--flush">Empezar una familia nueva</h2>
      <form className="login__form login__form--tight" onSubmit={createHousehold} noValidate>
        <Field id="householdName" label="Nombre de la familia" error={create.errors.householdName}>
          <TextInput id="householdName" name="householdName" autoComplete="off" placeholder="Familia del Collado" />
        </Field>
        <Field id="createName" label="Tu nombre" error={create.errors.displayName}>
          <TextInput id="createName" name="displayName" autoComplete="given-name" />
        </Field>
        <FormFooter
          label="Crear la familia"
          savingLabel="Creando…"
          saving={create.saving}
          error={create.errors.form}
          inline
        />
      </form>

      <div className="login__footer">
        <Button variant="outline" small onClick={() => void account.signOut()}>
          Cerrar sesión
        </Button>
      </div>
    </div>
  );
}
