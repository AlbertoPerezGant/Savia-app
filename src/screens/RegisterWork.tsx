import { useState } from 'react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ChipGroup } from '../components/ChipGroup';
import { Field, Select, TextInput } from '../components/Field';
import { PageTitle } from '../components/PageTitle';
import { useQuery } from '../data/useQuery';
import { parcelOptions } from '../domain/farms';
import { workTypeLabel, workTypes } from '../domain/labels';
import type { WorkType } from '../domain/types';
import { useOnline } from '../hooks/useOnline';

const typeOptions = workTypes.map((t) => ({ value: t, label: workTypeLabel[t] }));

export function RegisterWork() {
  const [type, setType] = useState<WorkType>('pruning');
  const online = useOnline();
  const farms = useQuery((r) => r.farms.list(), []);
  if (!farms) return null;
  const parcels = parcelOptions(farms);

  return (
    <form className="contents" onSubmit={(e) => e.preventDefault()}>
      <PageTitle title="Nueva labor" />
      {!online && (
        <Card tone="warning" compact style={{ margin: '8px 20px 0', borderRadius: 12 }}>
          Sin conexión · se guardará en el móvil y se sincronizará después
        </Card>
      )}

      <div className="form">
        <Field id="parcel" label="Finca · Parcela">
          <Select id="parcel" defaultValue={parcels[0]?.value}>
            {parcels.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>

        <div className="field">
          <span className="field__label" aria-hidden="true">
            Tipo de labor
          </span>
          <ChipGroup label="Tipo de labor" options={typeOptions} value={type} onChange={setType} size="md" wrap />
        </div>

        <div className="field-row">
          <Field id="date" label="Fecha">
            <TextInput id="date" defaultValue="07/12/2026" inputMode="numeric" />
          </Field>
          <Field id="cost" label="Coste (€)">
            <TextInput id="cost" defaultValue="180" inputMode="decimal" />
          </Field>
        </div>

        <Field id="notes" label="Notas">
          <TextInput id="notes" defaultValue="Poda de formación, filas 1 a 8" />
        </Field>

        <Button variant="dashed">Añadir foto</Button>
      </div>

      <div className="footer-actions flush-top">
        <Button type="submit">Guardar labor</Button>
      </div>
    </form>
  );
}
