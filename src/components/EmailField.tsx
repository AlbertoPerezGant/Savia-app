import { Field, TextInput } from './Field';

export function EmailField({ error }: { error?: string }) {
  return (
    <Field id="email" label="Correo electrónico" error={error}>
      <TextInput id="email" name="email" type="email" autoComplete="email" placeholder="nombre@correo.com" />
    </Field>
  );
}
