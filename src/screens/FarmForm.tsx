import type { FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Field, TextInput } from '../components/Field';
import { FormFooter } from '../components/FormFooter';
import { PageTitle } from '../components/PageTitle';
import { useRepositories } from '../data/repositories/context';
import { useQuery } from '../data/useQuery';
import { farmInputSchema } from '../domain/schemas';
import { useFormSave } from '../hooks/useFormSave';
import { formText } from '../lib/forms';

/** New farm at /fincas/nueva; edit at /fincas/:farmId/editar. */
export function FarmForm() {
  const { farmId } = useParams();
  const repositories = useRepositories();
  const navigate = useNavigate();
  const { errors, saving, submit } = useFormSave();
  const data = useQuery(async (r) => ({ farm: farmId ? await r.farms.get(farmId) : undefined }), [farmId]);
  if (!data) return null;
  const { farm } = data;
  if (farmId && !farm) return <Navigate to="/fincas" replace />;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = { name: formText(event.currentTarget)('name') };
    void submit(
      farmInputSchema,
      input,
      async () => {
        if (farm) {
          await repositories.farms.update(farm.id, input);
          navigate(`/fincas/${farm.id}`);
        } else {
          const id = await repositories.farms.create(input);
          // Replace the form in history, so «back» from the new farm goes to the list.
          navigate(`/fincas/${id}`, { replace: true });
        }
      },
      'No se ha podido guardar la finca. Inténtalo otra vez.',
    );
  }

  return (
    <form className="contents" onSubmit={save} noValidate>
      <PageTitle
        back={farm ? { to: `/fincas/${farm.id}`, label: `Finca ${farm.name}` } : { to: '/fincas', label: 'Mis fincas' }}
        title={farm ? 'Editar finca' : 'Nueva finca'}
      />
      <div className="form">
        <Field id="name" label="Nombre" error={errors.name}>
          <TextInput id="name" name="name" defaultValue={farm?.name} placeholder="El Collado" autoComplete="off" />
        </Field>
        {!farm && <p className="muted">Después podrás añadirle las parcelas.</p>}
      </div>
      <FormFooter label="Guardar finca" saving={saving} error={errors.form} />
    </form>
  );
}
