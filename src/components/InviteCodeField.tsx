import { Field, TextInput } from './Field';

export function InviteCodeField({ error }: { error?: string }) {
  return (
    <Field id="inviteCode" label="Código de invitación" error={error}>
      <TextInput
        id="inviteCode"
        name="inviteCode"
        autoComplete="off"
        autoCapitalize="characters"
        placeholder="ABCD2345"
      />
    </Field>
  );
}
