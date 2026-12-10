import { useState } from 'react';
import type { z } from 'zod';
import { fieldErrors, type FieldErrors } from '../lib/forms';

/**
 * The submit flow every form shares: validate with the schema and show what to fix,
 * or save, showing `failure` if saving throws. `errors.form` holds that message.
 */
export function useFormSave() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  async function submit<S extends z.ZodType>(schema: S, input: z.input<S>, save: () => Promise<void>, failure: string) {
    const result = schema.safeParse(input);
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await save();
    } catch {
      setErrors({ form: failure });
      setSaving(false);
    }
  }

  return { errors, saving, submit };
}
