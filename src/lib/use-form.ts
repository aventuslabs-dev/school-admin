'use client';

import { useState } from 'react';
import type { z } from 'zod';

type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const REQUIRED_MESSAGE = 'This field is required.';

/**
 * Minimal form state backed by the same zod schema the API uses, so the
 * browser and server enforce identical rules. `invalidMessages` overrides the
 * schema's (API-oriented) wording with UI copy for filled-in but invalid fields.
 */
export function useForm<S extends z.ZodObject>(
  schema: S,
  initial: Record<keyof z.input<S>, string>,
  invalidMessages: Partial<Record<keyof z.input<S>, string>> = {},
) {
  type Values = typeof initial;
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<FieldErrors<Values>>({});

  const setField = (field: keyof Values, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  /** Returns parsed data, or null after recording the first error per field. */
  const validate = (): z.infer<S> | null => {
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      return result.data;
    }
    const next: FieldErrors<Values> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof Values | undefined;
      if (field === undefined || next[field]) continue;
      next[field] =
        values[field].trim() === '' ? REQUIRED_MESSAGE : (invalidMessages[field] ?? issue.message);
    }
    setErrors(next);
    return null;
  };

  /** Shows an error (e.g. from the server) under a specific field. */
  const setFieldError = (field: keyof Values, message: string) =>
    setErrors((e) => ({ ...e, [field]: message }));

  return { values, errors, setField, setFieldError, validate };
}
