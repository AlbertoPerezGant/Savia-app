import { parcelOptions } from '../domain/farms';
import type { Farm } from '../domain/types';
import { Field, Select } from './Field';

type ParcelSelectProps = { id: string; farms: Farm[] };

/** «Finca · Parcela» picker with every parcel of every farm. */
export function ParcelSelect({ id, farms }: ParcelSelectProps) {
  const options = parcelOptions(farms);
  return (
    <Field id={id} label="Finca · Parcela">
      <Select id={id} defaultValue={options[0]?.value}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}
