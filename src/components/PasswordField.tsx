import { Field, TextInput } from './Field';

type PasswordFieldProps = {
  /** A password being chosen, rather than the one the person already has. */
  isNew?: boolean;
  label?: string;
  error?: string;
};

export function PasswordField({ isNew, label = 'Contraseña', error }: PasswordFieldProps) {
  return (
    <Field id="password" label={label} error={error}>
      <TextInput
        id="password"
        name="password"
        type="password"
        autoComplete={isNew ? 'new-password' : 'current-password'}
        placeholder={isNew ? 'Al menos 8 caracteres' : 'Tu contraseña'}
      />
    </Field>
  );
}
