import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChipGroup } from '../components/ChipGroup';
import { Field, TextInput } from '../components/Field';
import { FormFooter } from '../components/FormFooter';
import { PageTitle } from '../components/PageTitle';
import { useRepositories } from '../data/repositories/context';
import { useQuery } from '../data/useQuery';
import { irrigationLabel } from '../domain/labels';
import { parcelInputSchema } from '../domain/schemas';
import type { Farm, Irrigation, Parcel } from '../domain/types';
import { formatDecimal } from '../lib/format';
import { useFormSave } from '../hooks/useFormSave';
import { formText } from '../lib/forms';
import { parseHectares, parseInteger } from '../lib/parse';

const irrigationOptions: { value: Irrigation | 'unknown'; label: string }[] = [
  { value: 'unknown', label: 'Sin indicar' },
  { value: 'dry', label: irrigationLabel.dry },
  { value: 'irrigated', label: irrigationLabel.irrigated },
];

/** New parcel at /fincas/:farmId/parcelas/nueva; edit at /fincas/:farmId/parcelas/:parcelId. */
export function ParcelForm() {
  const { farmId = '', parcelId } = useParams();
  const data = useQuery(
    async (r) => {
      const [farm, parcel] = await Promise.all([r.farms.get(farmId), parcelId ? r.parcels.get(parcelId) : undefined]);
      return { farm, parcel: parcel?.farmId === farmId ? parcel : undefined };
    },
    [farmId, parcelId],
  );
  if (!data) return null;
  const { farm, parcel } = data;
  if (!farm) return <Navigate to="/fincas" replace />;
  if (parcelId && !parcel) return <Navigate to={`/fincas/${farm.id}`} replace />;
  // A new key per parcel starts the form over with that parcel's values.
  return <ParcelFields key={parcel?.id ?? 'new'} farm={farm} parcel={parcel} />;
}

type ParcelFieldsProps = { farm: Farm; parcel?: Parcel };

function ParcelFields({ farm, parcel }: ParcelFieldsProps) {
  const repositories = useRepositories();
  const navigate = useNavigate();
  const [irrigation, setIrrigation] = useState<Irrigation | 'unknown'>(parcel?.irrigation ?? 'unknown');
  const { errors, saving, submit } = useFormSave();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = formText(event.currentTarget);
    const input = {
      name: text('name'),
      areaM2: parseHectares(text('areaM2')) ?? NaN,
      treeCount: parseInteger(text('treeCount')) ?? 0,
      variety: text('variety'),
      irrigation: irrigation === 'unknown' ? undefined : irrigation,
    };
    void submit(
      parcelInputSchema,
      input,
      async () => {
        if (parcel) await repositories.parcels.update(parcel.id, input);
        else await repositories.parcels.create(farm.id, input);
        navigate(`/fincas/${farm.id}`);
      },
      'No se ha podido guardar la parcela. Inténtalo otra vez.',
    );
  }

  return (
    <form className="contents" onSubmit={save} noValidate>
      <PageTitle
        back={{ to: `/fincas/${farm.id}`, label: `Finca ${farm.name}` }}
        title={parcel ? 'Editar parcela' : 'Nueva parcela'}
      />
      <div className="form">
        <Field id="name" label="Nombre" error={errors.name}>
          <TextInput id="name" name="name" defaultValue={parcel?.name} placeholder="Parcela Norte" autoComplete="off" />
        </Field>
        <div className="field-row">
          <Field id="areaM2" label="Superficie (ha)" error={errors.areaM2}>
            <TextInput
              id="areaM2"
              name="areaM2"
              defaultValue={parcel && formatDecimal(parcel.areaM2 / 10_000, 4)}
              placeholder="2,4"
              inputMode="decimal"
            />
          </Field>
          <Field id="treeCount" label="Olivos" error={errors.treeCount}>
            <TextInput
              id="treeCount"
              name="treeCount"
              defaultValue={parcel?.treeCount}
              placeholder="310"
              inputMode="numeric"
            />
          </Field>
        </div>
        <Field id="variety" label="Variedad" error={errors.variety}>
          <TextInput id="variety" name="variety" defaultValue={parcel?.variety} placeholder="Picual" />
        </Field>
        <div className="field">
          <span className="field__label" aria-hidden="true">
            Riego
          </span>
          <ChipGroup
            label="Riego"
            options={irrigationOptions}
            value={irrigation}
            onChange={setIrrigation}
            size="md"
            wrap
          />
        </div>
      </div>
      <FormFooter label="Guardar parcela" saving={saving} error={errors.form} />
    </form>
  );
}
