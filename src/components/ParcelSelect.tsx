import { parcelOptions } from '../domain/farms';
import type { Farm, Id } from '../domain/types';
import { Field, Select } from './Field';

type ParcelSelectProps = { id: string; farms: Farm[]; defaultValue?: Id; error?: string };

/** «Finca · Parcela» picker with every parcel of every farm. Its form value is the parcel id. */
export function ParcelSelect({ id, farms, defaultValue, error }: ParcelSelectProps) {
  const options = parcelOptions(farms);
  return (
    <Field id={id} label="Finca · Parcela" error={error}>
      <Select id={id} name={id} defaultValue={defaultValue ?? options[0]?.value}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}
