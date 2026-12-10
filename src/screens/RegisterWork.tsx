import { useEffect, useState } from 'react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ChipGroup } from '../components/ChipGroup';
import { Field, Select, TextInput } from '../components/Field';
import { PageTitle } from '../components/PageTitle';
import { farms, workTypes, type WorkType } from '../data/sample';

const typeOptions = workTypes.map((t) => ({ value: t, label: t }));
const parcelOptions = farms.flatMap((f) => f.parcels.map((p) => `${f.name} · ${p.name}`));

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return online;
}

export function RegisterWork() {
  const [type, setType] = useState<WorkType>('Poda');
  const online = useOnline();

  return (
    <form style={{ display: 'contents' }} onSubmit={(e) => e.preventDefault()}>
      <PageTitle title="Nueva labor" />
      {!online && (
        <Card tone="warning" style={{ margin: '8px 20px 0', padding: '10px 14px', borderRadius: 12 }}>
          Sin conexión · se guardará en el móvil y se sincronizará después
        </Card>
      )}

      <div className="form">
        <Field id="parcel" label="Finca · Parcela">
          <Select id="parcel" defaultValue={parcelOptions[0]}>
            {parcelOptions.map((o) => (
              <option key={o}>{o}</option>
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

      <div className="footer-actions" style={{ paddingTop: 0 }}>
        <Button type="submit">Guardar labor</Button>
      </div>
    </form>
  );
}
