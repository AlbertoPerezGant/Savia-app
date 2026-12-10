import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { Card } from '../components/Card';
import { ChipGroup } from '../components/ChipGroup';
import { Field, TextInput } from '../components/Field';
import { FormFooter } from '../components/FormFooter';
import { PageTitle } from '../components/PageTitle';
import { ParcelSelect } from '../components/ParcelSelect';
import { PhotoPicker } from '../components/PhotoPicker';
import { useRepositories } from '../data/repositories/context';
import { useQuery } from '../data/useQuery';
import { findParcel } from '../domain/farms';
import { workTypeLabel, workTypes } from '../domain/labels';
import { workInputSchema } from '../domain/schemas';
import type { WorkType } from '../domain/types';
import { useFormSave } from '../hooks/useFormSave';
import { useOnline } from '../hooks/useOnline';
import { today } from '../lib/dates';
import { formatDate } from '../lib/format';
import { formText } from '../lib/forms';
import { parseDate, parseMoney } from '../lib/parse';

const typeOptions = workTypes.map((t) => ({ value: t, label: workTypeLabel[t] }));

export function RegisterWork() {
  const repositories = useRepositories();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const online = useOnline();
  const [type, setType] = useState<WorkType>('pruning');
  const [photos, setPhotos] = useState<File[]>([]);
  const { errors, saving, submit } = useFormSave();
  const farms = useQuery((r) => r.farms.list(), []);
  if (!farms) return null;

  if (!farms.some((farm) => farm.parcels.length > 0)) {
    return (
      <>
        <PageTitle title="Nueva labor" />
        <p className="empty">Para registrar una labor, añade antes una finca con sus parcelas.</p>
        <div className="footer-actions">
          <ButtonLink to="/fincas">Ir a Mis fincas</ButtonLink>
        </div>
      </>
    );
  }

  // «Registrar labor en El Collado» opens the form on that farm's first parcel.
  const defaultParcel = farms.find((farm) => farm.id === params.get('finca'))?.parcels[0]?.id;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = formText(event.currentTarget);
    const input = {
      parcelId: text('parcelId'),
      type,
      date: parseDate(text('date')),
      costCents: parseMoney(text('costCents')) ?? 0,
      notes: text('notes'),
      photos,
    };
    const farmId = findParcel(farms ?? [], input.parcelId)?.farm.id;
    void submit(
      workInputSchema,
      input,
      async () => {
        await repositories.works.create(input);
        navigate(`/fincas/${farmId}/labores`);
      },
      'No se ha podido guardar la labor. Inténtalo otra vez.',
    );
  }

  return (
    <form className="contents" onSubmit={save} noValidate>
      <PageTitle title="Nueva labor" />
      {!online && (
        <Card tone="warning" compact style={{ margin: '8px 20px 0', borderRadius: 12 }}>
          Sin conexión · se guardará en el móvil y se sincronizará después
        </Card>
      )}

      <div className="form">
        <ParcelSelect id="parcelId" farms={farms} defaultValue={defaultParcel} error={errors.parcelId} />

        <div className="field">
          <span className="field__label" aria-hidden="true">
            Tipo de labor
          </span>
          <ChipGroup label="Tipo de labor" options={typeOptions} value={type} onChange={setType} size="md" wrap />
        </div>

        <div className="field-row">
          <Field id="date" label="Fecha" error={errors.date}>
            <TextInput id="date" name="date" defaultValue={formatDate(today())} inputMode="numeric" />
          </Field>
          <Field id="costCents" label="Coste (€)" error={errors.costCents}>
            <TextInput id="costCents" name="costCents" placeholder="0" inputMode="decimal" />
          </Field>
        </div>

        <Field id="notes" label="Notas" error={errors.notes}>
          <TextInput id="notes" name="notes" placeholder="Poda de formación, filas 1 a 8" />
        </Field>

        <PhotoPicker photos={photos} onChange={setPhotos} />
        {errors.photos && <p className="field__error">{errors.photos}</p>}
      </div>

      <FormFooter label="Guardar labor" saving={saving} error={errors.form} flushTop />
    </form>
  );
}
